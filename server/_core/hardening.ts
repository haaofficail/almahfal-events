import type { NextFunction, Request, Response } from "express";
import { appLogger } from "../logger";

type LimitRecord = { count: number; windowStart: number };

const globalStore = new Map<string, LimitRecord>();
const scopedStore = new Map<string, LimitRecord>();

const GLOBAL_WINDOW_MS = 15 * 60 * 1000;
const GLOBAL_MAX = 1000;  // رفع من 100 إلى 1000 — كل صفحة ترسل ~10 طلبات API
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const LOGIN_MAX = 15;  // رفع من 5 إلى 15 — يسمح بمحاولات تسجيل دخول معقولة
const SENSITIVE_WINDOW_MS = 5 * 60 * 1000;
const SENSITIVE_MAX = 100;  // رفع من 50 إلى 100 — للعمليات الحساسة

function getClientIp(req: Request): string {
  const xf = req.headers["x-forwarded-for"];
  const forwarded = Array.isArray(xf) ? xf[0] : xf;
  return (
    forwarded?.split(",")[0]?.trim() ||
    req.ip ||
    req.socket?.remoteAddress ||
    "unknown"
  );
}

function hit(store: Map<string, LimitRecord>, key: string, windowMs: number): LimitRecord {
  const now = Date.now();
  const current = store.get(key);
  if (!current || now - current.windowStart > windowMs) {
    const next = { count: 1, windowStart: now };
    store.set(key, next);
    return next;
  }
  current.count += 1;
  store.set(key, current);
  return current;
}

function isAuthRequest(req: Request): boolean {
  const route = `${req.originalUrl || ""} ${req.path || ""}`.toLowerCase();
  return /auth|login|otp|magiclink|magic-link/.test(route);
}

function isPaymentOrWebhookRequest(req: Request): boolean {
  const route = `${req.originalUrl || ""} ${req.path || ""}`.toLowerCase();
  return /payment|hyperpay|subscriptions|webhook/.test(route);
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self' https: wss:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
  );
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  next();
}

export function hardRateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  const ip = getClientIp(req);

  const globalKey = `global:${ip}`;
  const globalRecord = hit(globalStore, globalKey, GLOBAL_WINDOW_MS);
  if (globalRecord.count > GLOBAL_MAX) {
    res.status(429).json({
      error: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests",
    });
    return;
  }

  if (isAuthRequest(req) || isPaymentOrWebhookRequest(req)) {
    const authScope = isAuthRequest(req);
    const scope = authScope ? "auth-login" : "payment-webhook";
    const maxRequests = authScope ? LOGIN_MAX : SENSITIVE_MAX;
    const windowMs = authScope ? LOGIN_WINDOW_MS : SENSITIVE_WINDOW_MS;
    const scopedKey = `${scope}:${ip}`;
    const scopedRecord = hit(scopedStore, scopedKey, windowMs);
    if (scopedRecord.count > maxRequests) {
      appLogger.warn("rate_limit.blocked", {
        ip,
        scope,
        path: req.originalUrl,
      });
      res.status(429).json({
        error: "RATE_LIMIT_EXCEEDED",
        message: "Too many attempts",
      });
      return;
    }
  }

  next();
}

export function resilienceTimeoutMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (!isPaymentOrWebhookRequest(req)) {
    next();
    return;
  }

  const timeoutMs = 15_000;
  const timer = setTimeout(() => {
    if (!res.headersSent) {
      appLogger.error("request.timeout", {
        path: req.originalUrl,
        method: req.method,
        timeoutMs,
      });
      res.status(504).json({
        error: "REQUEST_TIMEOUT",
        message: "Operation timed out",
      });
    }
  }, timeoutMs);

  const cleanup = () => clearTimeout(timer);
  res.on("finish", cleanup);
  res.on("close", cleanup);
  next();
}

export function serverErrorLogMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.on("finish", () => {
    if (res.statusCode >= 500) {
      appLogger.error("http.5xx", {
        statusCode: res.statusCode,
        method: req.method,
        path: req.originalUrl,
      });
    }
  });
  next();
}
