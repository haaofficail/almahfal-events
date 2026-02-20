function normalizeEndpoint(endpoint: string): string {
  return endpoint.endsWith("/") ? endpoint.slice(0, -1) : endpoint;
}

export function initAnalytics(): void {
  const endpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined;
  const websiteId = import.meta.env.VITE_ANALYTICS_WEBSITE_ID as string | undefined;

  if (!endpoint || !websiteId || typeof document === "undefined") {
    return;
  }

  const source = `${normalizeEndpoint(endpoint)}/umami`;
  const existing = document.querySelector(`script[src="${source}"]`);
  if (existing) {
    return;
  }

  const script = document.createElement("script");
  script.defer = true;
  script.src = source;
  script.setAttribute("data-website-id", websiteId);
  document.head.appendChild(script);
}
