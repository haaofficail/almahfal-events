import * as Sentry from "@sentry/react";

// Initialize Sentry for error tracking
export function initSentry() {
  // Only initialize in production or if DSN is provided
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  
  if (!dsn) {
    console.log("[Sentry] No DSN provided, error tracking disabled");
    return;
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    
    // Performance Monitoring
    tracesSampleRate: 0.1, // 10% of transactions
    
    // Session Replay
    replaysSessionSampleRate: 0.1, // 10% of sessions
    replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors
    
    // Filter out non-critical errors
    beforeSend(event, hint) {
      // Ignore network errors from third-party scripts
      if (event.exception?.values?.[0]?.type === "ChunkLoadError") {
        return null;
      }
      
      // Ignore canceled requests
      if (event.exception?.values?.[0]?.value?.includes("AbortError")) {
        return null;
      }
      
      return event;
    },
    
    // Integrations
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
  });

  console.log("[Sentry] Error tracking initialized");
}

// Capture custom error with context
export function captureError(error: Error, context?: Record<string, any>) {
  Sentry.captureException(error, {
    extra: context,
  });
}

// Set user context for error tracking
export function setUserContext(user: { id: string; name?: string; role?: string } | null) {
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

// Add breadcrumb for debugging
export function addBreadcrumb(message: string, category: string, data?: Record<string, any>) {
  Sentry.addBreadcrumb({
    message,
    category,
    data,
    level: "info",
  });
}

// Export Sentry for direct access
export { Sentry };
