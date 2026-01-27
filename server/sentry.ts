import * as Sentry from "@sentry/node";

// Initialize Sentry for server-side error tracking
export function initServerSentry() {
  const dsn = process.env.SENTRY_DSN;
  
  if (!dsn) {
    console.log("[Sentry] No DSN provided, server error tracking disabled");
    return;
  }

  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || "development",
    
    // Performance Monitoring
    tracesSampleRate: 0.1,
    
    // Filter out non-critical errors
    beforeSend(event, hint) {
      // Ignore connection reset errors
      if (event.exception?.values?.[0]?.value?.includes("ECONNRESET")) {
        return null;
      }
      
      return event;
    },
  });

  console.log("[Sentry] Server error tracking initialized");
}

// Capture server error with context
export function captureServerError(error: Error, context?: Record<string, any>) {
  Sentry.captureException(error, {
    extra: context,
  });
}

// Set user context for server requests
export function setServerUserContext(user: { id: string; name?: string; role?: string } | null) {
  if (user) {
    Sentry.setUser({
      id: user.id,
      username: user.name,
      role: user.role,
    });
  } else {
    Sentry.setUser(null);
  }
}

// Express error handler middleware
export function sentryErrorHandler() {
  return Sentry.expressErrorHandler();
}

// Export Sentry for direct access
export { Sentry };
