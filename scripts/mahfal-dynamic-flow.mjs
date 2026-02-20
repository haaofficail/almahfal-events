#!/usr/bin/env node

const baseUrl = process.env.TARGET_BASE_URL || "https://getnasaq.com";
const name = process.env.MAHFAL_NAME || "سعد";
const password = process.env.MAHFAL_PASSWORD || "Saad@123";
const role = "user";
const expectedCommit = process.env.EXPECT_COMMIT_SHA || "";
const expectedVersion = process.env.EXPECT_APP_VERSION || "";

function randomSaudiPhone() {
  const n = Math.floor(10000000 + Math.random() * 89999999);
  return `05${n}`;
}

async function postTrpc(path, jsonBody) {
  const res = await fetch(`${baseUrl}/api/trpc/${path}?batch=1`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ 0: { json: jsonBody } }),
  });

  const text = await res.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = text;
  }

  return { status: res.status, body: parsed };
}

function extractTrpcError(response) {
  const item = Array.isArray(response.body) ? response.body[0] : null;
  const error = item?.error?.json;
  if (!error) return null;
  return {
    message: error.message,
    code: error.data?.code,
    path: error.data?.path,
    errorCode: error.data?.errorCode,
    referenceId: error.data?.referenceId,
  };
}

async function run() {
  const summary = {
    baseUrl,
    name,
    phone: randomSaudiPhone(),
    password,
    expectedCommit,
    expectedVersion,
    steps: [],
    success: false,
  };

  const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json()).catch((e) => ({ ok: false, error: String(e) }));
  const version = await fetch(`${baseUrl}/api/version`).then((r) => r.json()).catch((e) => ({ ok: false, error: String(e) }));

  summary.steps.push({ step: "health", result: health });
  summary.steps.push({ step: "version", result: version });

  const resolvedCommit =
    version?.build?.commitSha ||
    health?.build?.commitSha ||
    "unknown";
  const resolvedVersion =
    version?.build?.version ||
    health?.build?.version ||
    "unknown";

  const commitMatch = !expectedCommit || resolvedCommit.startsWith(expectedCommit);
  const versionMatch = !expectedVersion || resolvedVersion === expectedVersion;

  summary.steps.push({
    step: "deployment_fingerprint",
    ok: commitMatch && versionMatch,
    resolved: {
      commitSha: resolvedCommit,
      version: resolvedVersion,
    },
    expected: {
      commitShaPrefix: expectedCommit || undefined,
      version: expectedVersion || undefined,
    },
  });

  const registerResponse = await postTrpc("mahfalAuth.register", {
    name,
    phone: summary.phone,
    password,
    role,
  });

  const registerErr = extractTrpcError(registerResponse);
  summary.steps.push({
    step: "register",
    status: registerResponse.status,
    ok: !registerErr,
    error: registerErr,
  });

  const loginResponse = await postTrpc("mahfalAuth.loginWithPassword", {
    phone: summary.phone,
    password,
  });

  const loginErr = extractTrpcError(loginResponse);
  summary.steps.push({
    step: "login",
    status: loginResponse.status,
    ok: !loginErr,
    error: loginErr,
  });

  summary.success = commitMatch && versionMatch && !registerErr && !loginErr;

  console.log(JSON.stringify(summary, null, 2));

  if (!summary.success) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("[mahfal-dynamic-flow] fatal", err);
  process.exit(1);
});
