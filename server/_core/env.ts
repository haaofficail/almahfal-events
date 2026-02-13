const resolvedJwt = process.env.JWT_SECRET;
if (!resolvedJwt && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET is required in production");
}
if (!resolvedJwt) {
  console.warn("[Env] Using insecure default JWT secret for development");
}

export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: resolvedJwt ?? "insecure-dev-secret",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  // Taqnyat SMS
  taqnyatBearerToken: process.env.TAQNYAT_BEARER_TOKEN ?? "",
  taqnyatSenderId: process.env.TAQNYAT_SENDER_ID ?? "",
};
