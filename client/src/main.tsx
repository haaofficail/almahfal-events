import { trpc } from "@/lib/trpc";
import { UNAUTHED_ERR_MSG } from '@shared/const';
import { initSentry, captureError } from "@/lib/sentry";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpLink, TRPCClientError } from "@trpc/client";
import { createRoot } from "react-dom/client";
import superjson from "superjson";
import App from "./App";
import { getLoginUrl } from "./const";
import { detectPortal } from "@shared/portal-config";
import { initAnalytics } from "@/lib/analytics";
import "./index.css";
import "./design-system/nasaq-theme.css";
import { ToastProvider } from "@/contexts/ToastContext";
import { PortalThemeProvider } from "@/themes";
import DynamicThemeProvider from "@/themes/DynamicThemeProvider";
import { initErrorInterceptor } from "@/lib/errors/errorInterceptor";
import { AppError } from "@/lib/errors/AppError";

// Initialize Sentry for error tracking
initSentry();

// Initialize analytics script only when env variables are configured
initAnalytics();

// Initialize Global Error Interceptor
initErrorInterceptor((error: AppError) => {
  console.error("[Global Error]", error.toJSON());
  captureError(error, { type: "global", errorCode: error.errorCode });
});

const queryClient = new QueryClient();

const redirectToLoginIfUnauthorized = (error: unknown) => {
  if (!(error instanceof TRPCClientError)) return;
  if (typeof window === "undefined") return;

  const isUnauthorized = error.message === UNAUTHED_ERR_MSG;

  if (!isUnauthorized) return;

  // تحديد البوابة حسب المسار الحالي
  const path = window.location.pathname;
  const portal = detectPortal(path);
  const loginUrl = getLoginUrl(portal, path);

  // منع حلقة التوجيه إذا كنا بالفعل في صفحة تسجيل الدخول
  if (path === loginUrl || path.startsWith(loginUrl)) return;

  window.location.href = loginUrl;
};

queryClient.getQueryCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.query.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Query Error]", error);
    if (error instanceof Error) captureError(error, { type: "query" });
  }
});

queryClient.getMutationCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.mutation.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Mutation Error]", error);
    if (error instanceof Error) captureError(error, { type: "mutation" });
  }
});

const trpcClient = trpc.createClient({
  links: [
    httpLink({
      url: "/api/trpc",
      transformer: superjson as any,
      fetch(input, init) {
        return globalThis.fetch(input, {
          ...(init ?? {}),
          credentials: "include",
        });
      },
    }),
  ],
});

createRoot(document.getElementById("root")!).render(
  <trpc.Provider client={trpcClient} queryClient={queryClient}>
    <QueryClientProvider client={queryClient}>
      <PortalThemeProvider defaultPortal="neutral">
        <DynamicThemeProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </DynamicThemeProvider>
      </PortalThemeProvider>
    </QueryClientProvider>
  </trpc.Provider>
);
