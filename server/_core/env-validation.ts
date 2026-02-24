type ValidationMode = "runtime" | "production" | "ci";

interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

function isProductionLike(env: NodeJS.ProcessEnv): boolean {
  return env.NODE_ENV === "production" || env.MAHFAL_ENV === "production";
}

function hasValue(value: string | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function isTestDatabaseUrl(url: string): boolean {
  const normalized = url.toLowerCase();
  return (
    normalized.includes("test") ||
    normalized.includes("_ci") ||
    normalized.includes("localhost") ||
    normalized.includes("127.0.0.1")
  );
}

function validateDatabaseUrl(url: string): string[] {
  const errors: string[] = [];
  try {
    const parsed = new URL(url);
    if (!["mysql:", "mysql2:"].includes(parsed.protocol)) {
      errors.push("DATABASE_URL must use mysql protocol");
    }
  } catch {
    errors.push("DATABASE_URL is not a valid URL");
  }
  return errors;
}

export function validateEnvironment(mode: ValidationMode, env: NodeJS.ProcessEnv = process.env): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const effectiveMode: ValidationMode =
    mode === "runtime" ? (isProductionLike(env) ? "production" : "ci") : mode;

  if (effectiveMode === "production") {
    // Manus provides these built-in secrets automatically
    // Only validate DATABASE_URL which must be explicitly configured
    const required = ["DATABASE_URL"] as const;
    for (const key of required) {
      if (!hasValue(env[key])) {
        errors.push(`${key} is required in production`);
      }
    }

    // Validate JWT_SECRET if provided (Manus provides a default)
    if (hasValue(env.JWT_SECRET) && (env.JWT_SECRET as string).length < 32) {
      errors.push("JWT_SECRET must be at least 32 characters in production");
    }

    // Validate STRIPE_WEBHOOK_SECRET if provided (Manus provides a default)
    if (hasValue(env.STRIPE_WEBHOOK_SECRET) && !String(env.STRIPE_WEBHOOK_SECRET).startsWith("whsec_")) {
      errors.push("STRIPE_WEBHOOK_SECRET must start with whsec_");
    }

    // BACKUP_ENABLED is optional (Manus handles backups)
    // OWNER_OPEN_ID is provided by Manus automatically

    if (hasValue(env.DATABASE_URL)) {
      errors.push(...validateDatabaseUrl(env.DATABASE_URL as string));
      if (isTestDatabaseUrl(env.DATABASE_URL as string)) {
        errors.push("DATABASE_URL points to test/local database in production mode");
      }
    }

    if (env.MAHFAL_ENV !== "production") {
      warnings.push("MAHFAL_ENV is not set to production");
    }
  }

  if (effectiveMode === "ci") {
    if (hasValue(env.TEST_DATABASE_URL) && !isTestDatabaseUrl(env.TEST_DATABASE_URL as string)) {
      errors.push("TEST_DATABASE_URL must reference a test/ci/local database");
    }

    if (hasValue(env.DATABASE_URL) && !hasValue(env.TEST_DATABASE_URL)) {
      warnings.push("DATABASE_URL is set without TEST_DATABASE_URL; integration tests should use TEST_DATABASE_URL only");
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateRuntimeEnvOrThrow(): void {
  const result = validateEnvironment("runtime", process.env);
  if (!result.ok) {
    throw new Error(`[Env Validation] ${result.errors.join(" | ")}`);
  }
  if (result.warnings.length > 0) {
    console.warn(`[Env Validation] Warnings: ${result.warnings.join(" | ")}`);
  }
}
