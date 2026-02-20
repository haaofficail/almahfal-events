type LogLevel = "info" | "warn" | "error";

function emit(level: LogLevel, event: string, meta?: Record<string, unknown>): void {
  const payload = {
    ts: new Date().toISOString(),
    level,
    event,
    ...(meta || {}),
  };

  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  if (process.env.NODE_ENV !== "test") {
    console.log(line);
  }
}

export const appLogger = {
  info(event: string, meta?: Record<string, unknown>) {
    emit("info", event, meta);
  },
  warn(event: string, meta?: Record<string, unknown>) {
    emit("warn", event, meta);
  },
  error(event: string, meta?: Record<string, unknown>) {
    emit("error", event, meta);
  },
};
