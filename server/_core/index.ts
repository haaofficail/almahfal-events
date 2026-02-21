import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { startReminderCron } from "../cron-reminders";
import { startSubscriptionNotificationCron } from "../subscription-notifications";
import { handleIcalExport } from "../routers-ical";
import { startIcalSyncCron } from "../cron-ical-sync";
import seedDefaultAdminRouter from "../routes/seed-default-admin";
import promoteAdminRouter from "../routes/promote-admin";
import { healthCheck, requestTrackingMiddleware } from "../monitoring-system";
import { captureServerError, initServerSentry, sentryErrorHandler } from "../sentry";
import { getBuildInfo } from "../build-info";
import { validateRuntimeEnvOrThrow } from "./env-validation";
import { handleStripeWebhook, verifyStripeSignature } from "../stripe-webhook";
import { appLogger } from "../logger";
import {
  hardRateLimitMiddleware,
  resilienceTimeoutMiddleware,
  securityHeadersMiddleware,
  serverErrorLogMiddleware,
} from "./hardening";


function isPortAvailable(port: number, host: string = "0.0.0.0"): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen({ port, host }, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000, host: string = "0.0.0.0"): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port, host)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  validateRuntimeEnvOrThrow();
  initServerSentry();
  const buildInfo = getBuildInfo();
  const startedAt = new Date().toISOString();

  const app = express();
  const server = createServer(app);

  app.use(securityHeadersMiddleware);
  app.use(serverErrorLogMiddleware);
  app.use(hardRateLimitMiddleware);
  app.use(resilienceTimeoutMiddleware);
  app.use(requestTrackingMiddleware());

  app.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), async (req, res) => {
    try {
      const signature = req.headers["stripe-signature"];
      if (typeof signature !== "string" || !signature) {
        appLogger.warn("stripe_webhook.missing_signature", { path: req.path });
        return res.status(400).json({ error: "Missing stripe-signature" });
      }

      const secret = process.env.STRIPE_WEBHOOK_SECRET;
      if (!secret) {
        appLogger.error("stripe_webhook.secret_missing", { path: req.path });
        return res.status(500).json({ error: "Webhook secret not configured" });
      }

      const rawPayload = Buffer.isBuffer(req.body)
        ? req.body.toString("utf8")
        : JSON.stringify(req.body ?? {});

      if (!verifyStripeSignature(rawPayload, signature, secret)) {
        appLogger.warn("stripe_webhook.invalid_signature", { path: req.path });
        return res.status(400).json({ error: "Invalid signature" });
      }

      const event = JSON.parse(rawPayload);
      const result = await handleStripeWebhook(event);
      if (!result.success) {
        appLogger.error("stripe_webhook.handler_failed", {
          eventId: event?.id,
          eventType: event?.type,
          error: result.error,
        });
        return res.status(500).json(result);
      }

      return res.status(200).json(result);
    } catch (error: any) {
      appLogger.error("stripe_webhook.unhandled", {
        message: error?.message,
      });
      return res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // Health check endpoint
  app.get("/api/health", async (_req, res) => {
    const details = await healthCheck();
    const statusCode = details.status === "healthy" ? 200 : details.status === "degraded" ? 200 : 503;
    res.status(statusCode).json({
      ok: details.status !== "unhealthy",
      ...details,
      build: buildInfo,
      startedAt,
    });
  });

  app.get("/api/version", (_req, res) => {
    res.status(200).json({
      ok: true,
      build: buildInfo,
      startedAt,
      now: new Date().toISOString(),
    });
  });

  app.get("/souq", (_req, res) => {
    res.redirect(302, "/souq/services");
  });

  app.get("/marketplace", (_req, res) => {
    res.redirect(302, "/souq/services");
  });

  app.get("/market", (_req, res) => {
    res.redirect(302, "/souq/services");
  });



  // Seed default admin endpoint (for production setup)
  app.use("/api", seedDefaultAdminRouter);

  // Promote-me admin endpoint (only works when no admin exists)
  app.use("/api", promoteAdminRouter);



  // iCal Export endpoint
  app.get("/api/ical/export/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const icalContent = await handleIcalExport(token);
      
      if (!icalContent) {
        return res.status(404).send("رابط غير صالح");
      }
      
      res.setHeader("Content-Type", "text/calendar; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="mahfal-calendar.ics"');
      res.send(icalContent);
    } catch (error) {
      console.error("iCal export error:", error);
      res.status(500).send("خطأ في تصدير التقويم");
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // Global error handler - منع تسريب أخطاء SQL/DB للمستخدم
  app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const referenceId = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    appLogger.error("global_error_handler", {
      referenceId,
      message: err?.message || String(err),
      path: req.path,
      method: req.method,
    });
    captureServerError(err instanceof Error ? err : new Error(String(err)), {
      referenceId,
      path: req.path,
      method: req.method,
    });
    
    // تحويل أخطاء DB إلى رسائل آمنة
    const isDbError = err.message?.includes('ER_') ||
      err.message?.includes('ECONNREFUSED') ||
      err.message?.includes('no available peers') ||
      err.message?.includes('PROTOCOL_') ||
      err.message?.includes('ETIMEDOUT');
    
    if (isDbError) {
      return res.status(503).json({
        error: 'SERVICE_TEMPORARILY_UNAVAILABLE',
        message: 'حدث خطأ مؤقت في النظام. يرجى المحاولة لاحقاً.',
        referenceId,
      });
    }
    
    res.status(err.status || 500).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: 'حدث خطأ غير متوقع.',
      referenceId,
    });
  });

  app.use(sentryErrorHandler());

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const host = process.env.HOST || "0.0.0.0";
  const preferredPort = parseInt(process.env.PORT || "3000");
  const allowPortFallback = process.env.NODE_ENV === "development";

  if (!allowPortFallback) {
    const portAvailable = await isPortAvailable(preferredPort, host);
    if (!portAvailable) {
      throw new Error(
        `Port ${preferredPort} is busy in production mode. Keep PORT fixed so domain/reverse-proxy routing stays stable.`
      );
    }
  }

  const port = allowPortFallback ? await findAvailablePort(preferredPort, host) : preferredPort;

  if (allowPortFallback && port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} in development mode`);
  }

  server.listen(port, host, () => {
    console.log(`Server running on http://${host}:${port}/`);
    
    // بدء نظام التذكيرات المجدولة
    startReminderCron();
    
    // بدء نظام إشعارات الاشتراكات
    startSubscriptionNotificationCron();
    
    // بدء نظام مزامنة iCal
    startIcalSyncCron();
  });
}

startServer().catch(console.error);
