#!/usr/bin/env tsx
import "dotenv/config";
import { validateEnvironment } from "../server/_core/env-validation";

function parseMode(): "production" | "ci" {
  const modeArg = process.argv.find((arg) => arg.startsWith("--mode="));
  const mode = modeArg?.split("=")[1];
  if (mode === "production") return "production";
  return "ci";
}

const mode = parseMode();
const result = validateEnvironment(mode, process.env);

if (result.warnings.length > 0) {
  for (const warning of result.warnings) {
    console.warn(`[env:validate][warn] ${warning}`);
  }
}

if (!result.ok) {
  for (const error of result.errors) {
    console.error(`[env:validate][error] ${error}`);
  }
  process.exit(1);
}

console.log(`[env:validate] mode=${mode} passed`);
