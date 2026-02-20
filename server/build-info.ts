import fs from "node:fs";
import path from "node:path";

type BuildInfo = {
  version: string;
  commitSha: string;
  commitShort: string;
  deployedAt: string;
  nodeEnv: string;
  runtime: "node";
};

let cachedVersion: string | null = null;

function readPackageVersion(): string {
  if (cachedVersion) return cachedVersion;

  try {
    const packageJsonPath = path.resolve(process.cwd(), "package.json");
    const packageJsonRaw = fs.readFileSync(packageJsonPath, "utf8");
    const packageJson = JSON.parse(packageJsonRaw) as { version?: string };
    cachedVersion = packageJson.version || "0.0.0";
  } catch {
    cachedVersion = "0.0.0";
  }

  return cachedVersion;
}

function resolveCommitSha(): string {
  return (
    process.env.GIT_SHA ||
    process.env.COMMIT_SHA ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.RENDER_GIT_COMMIT ||
    process.env.RAILWAY_GIT_COMMIT_SHA ||
    "unknown"
  );
}

export function getBuildInfo(): BuildInfo {
  const commitSha = resolveCommitSha();
  return {
    version: process.env.APP_VERSION || readPackageVersion(),
    commitSha,
    commitShort: commitSha === "unknown" ? "unknown" : commitSha.slice(0, 8),
    deployedAt: process.env.DEPLOYED_AT || process.env.BUILD_TIME || "unknown",
    nodeEnv: process.env.NODE_ENV || "development",
    runtime: "node",
  };
}
