#!/usr/bin/env node
import mysql from "mysql2/promise";
import { spawnSync } from "node:child_process";

const command = process.argv[2] || "check";
const dbUrl = process.env.TEST_DATABASE_URL;

if (!dbUrl) {
  console.error("[test-db] TEST_DATABASE_URL مطلوب");
  process.exit(1);
}

function getDatabaseName(urlString) {
  const url = new URL(urlString);
  return url.pathname.replace(/^\//, "");
}

function assertSafeResetTarget(urlString) {
  const dbName = getDatabaseName(urlString).toLowerCase();
  const allowed = dbName.includes("test") || dbName.includes("_ci") || process.env.ALLOW_TEST_DB_RESET === "1";
  if (!allowed) {
    throw new Error(`[test-db] رفض reset على قاعدة غير اختبارية: ${dbName}. استخدم ALLOW_TEST_DB_RESET=1 للتجاوز.`);
  }
}

async function connect() {
  return mysql.createConnection(dbUrl);
}

async function check() {
  assertSafeResetTarget(dbUrl);
  const connection = await connect();
  try {
    const [rows] = await connection.query("SELECT DATABASE() AS db, NOW() AS now");
    const row = rows[0];
    console.log(`[test-db] connected db=${row.db} at ${row.now}`);
  } finally {
    await connection.end();
  }
}

async function reset() {
  assertSafeResetTarget(dbUrl);
  const connection = await connect();
  try {
    const [dbRows] = await connection.query("SELECT DATABASE() AS db");
    const dbName = dbRows[0].db;

    const [tables] = await connection.query(
      `SELECT table_name AS tableName
       FROM information_schema.tables
       WHERE table_schema = ?
         AND table_type = 'BASE TABLE'`,
      [dbName],
    );

    await connection.query("SET FOREIGN_KEY_CHECKS = 0");
    for (const { tableName } of tables) {
      await connection.query(`TRUNCATE TABLE \`${tableName}\``);
    }
    await connection.query("SET FOREIGN_KEY_CHECKS = 1");

    console.log(`[test-db] reset complete (tables=${tables.length})`);
  } finally {
    await connection.end();
  }
}

function run(commandName, args = []) {
  const env = {
    ...process.env,
    TEST_DATABASE_URL: dbUrl,
    DATABASE_URL: dbUrl,
  };
  const result = spawnSync(commandName, args, {
    stdio: "inherit",
    env,
    shell: process.platform === "win32",
  });
  if ((result.status ?? 1) !== 0) {
    process.exit(result.status ?? 1);
  }
}

function seed() {
  run("npx", ["tsx", "scripts/seed-complete.mjs"]);
}

function migrate() {
  run("npx", ["drizzle-kit", "push", "--force"]);
}

async function prepare() {
  await check();
  migrate();
  await reset();
  seed();
  console.log("[test-db] prepare complete");
}

try {
  if (command === "check") {
    await check();
  } else if (command === "reset") {
    await reset();
  } else if (command === "seed") {
    seed();
  } else if (command === "prepare") {
    await prepare();
  } else {
    console.error(`[test-db] command غير معروف: ${command}`);
    console.error("[test-db] الأوامر: check | reset | seed | prepare");
    process.exit(1);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
