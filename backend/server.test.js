"use strict";

const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");
const { newDb } = require("pg-mem");
const { createServer } = require("./server");

const servers = [];
const pools = [];
const allowedOrigin = "http://localhost:5500";
const adminCredentials = {
  username: "test-admin",
  password: "test-admin-password",
  sessionSecret: "test-session-secret-that-is-at-least-32-bytes",
};

async function startServer() {
  const { Pool } = newDb().adapters.createPg();
  const pool = new Pool();
  const server = createServer({
    pool,
    allowedOrigins: allowedOrigin,
    adminUsername: adminCredentials.username,
    adminPassword: adminCredentials.password,
    sessionSecret: adminCredentials.sessionSecret,
    secureCookies: false,
  });
  pools.push(pool);
  servers.push(server);
  await server.databaseReady;
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  function createClient() {
    const cookies = new Map();
    return async (route, options = {}) => {
      const response = await fetch(`${baseUrl}${route}`, {
        ...options,
        headers: {
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          Origin: allowedOrigin,
          ...(cookies.size
            ? { Cookie: [...cookies].map(([key, value]) => `${key}=${value}`).join("; ") }
            : {}),
          ...options.headers,
        },
      });
      for (const value of response.headers.getSetCookie()) {
        const [pair] = value.split(";");
        const separator = pair.indexOf("=");
        cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
      }
      return response;
    };
  }

  return { pool, baseUrl, request: createClient(), createClient };
}

async function submitComplaint(request, overrides = {}) {
  return request("/api/complaints", {
    method: "POST",
    body: JSON.stringify({
      name: "Test citizen",
      anonymous: false,
      areaType: "Rural",
      category: "Village Road",
      level: "District",
      description: "A section of the village road is damaged.",
      location: "Test village",
      ...overrides,
    }),
  });
}

test("requires a long administrator password and session secret", () => {
  assert.throws(
    () =>
      createServer({
        adminUsername: "admin",
        adminPassword: "too-short",
        sessionSecret: "test-session-secret-that-is-at-least-32-bytes",
        allowedOrigins: allowedOrigin,
      }),
    /ADMIN_PASSWORD of at least 12 characters/,
  );
});

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise((resolve, reject) =>
          server.close((error) => (error ? reject(error) : resolve())),
        ),
    ),
  );
  await Promise.all(pools.splice(0).map((pool) => pool.end()));
});

test("stores complaints in PostgreSQL and exposes only status to the public tracker", async () => {
  const { pool, request } = await startServer();
  const response = await submitComplaint(request);
  assert.equal(response.status, 201);
  const created = await response.json();
  assert.match(created.id, /^[0-9a-f-]{36}$/i);
  assert.equal(created.status, "Submitted");

  const statusResponse = await request(`/api/complaints/${created.id}`);
  assert.deepEqual(await statusResponse.json(), {
    id: created.id,
    status: "Submitted",
  });
  assert.equal(statusResponse.headers.get("x-content-type-options"), "nosniff");

  const statsResponse = await request("/api/stats");
  assert.deepEqual(await statsResponse.json(), {
    total: 1,
    resolved: 0,
    pending: 1,
    common: "Village Road",
  });
  const saved = await pool.query("SELECT description FROM complaints WHERE id = $1", [
    created.id,
  ]);
  assert.equal(saved.rows[0].description, "A section of the village road is damaged.");
});

test("serves the frontend from the API origin and reports database readiness", async () => {
  const { baseUrl } = await startServer();
  const [page, config, health] = await Promise.all([
    fetch(baseUrl),
    fetch(`${baseUrl}/config.js`),
    fetch(`${baseUrl}/healthz`),
  ]);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /data-page="admin"/);
  assert.equal(config.status, 200);
  assert.match(await config.text(), /window\.location\.origin/);
  assert.deepEqual(await health.json(), { status: "ok" });
});

test("rejects invalid, oversized, and cross-origin submissions", async () => {
  const { request, baseUrl } = await startServer();
  assert.equal(
    (
      await submitComplaint(request, {
        category: "Not a supported category",
      })
    ).status,
    400,
  );

  assert.equal(
    (
      await request("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/jsonp" },
        body: "{}",
      })
    ).status,
    415,
  );

  assert.equal(
    (
      await request("/api/complaints", {
        method: "POST",
        body: JSON.stringify({ description: "x".repeat(17_000) }),
      })
    ).status,
    413,
  );

  const disallowed = await fetch(`${baseUrl}/api/stats`, {
    headers: { Origin: "https://untrusted.example" },
  });
  assert.equal(disallowed.status, 403);
});

test("stores anonymous complaints without a submitted name", async () => {
  const { pool, request } = await startServer();
  const response = await submitComplaint(request, {
    name: "",
    anonymous: true,
    areaType: "Urban",
    category: "Traffic",
    description: "Traffic signals are not working at the intersection.",
    location: "",
  });
  assert.equal(response.status, 201);
  const saved = await pool.query("SELECT name FROM complaints");
  assert.equal(saved.rows[0].name, "");
  assert.throws(
    () =>
      createServer({
        pool,
        allowedOrigins: "*",
        ...adminCredentials,
      }),
    /exact HTTP or HTTPS origins/,
  );
});

test("limits a browser to one vote while allowing another browser to vote", async () => {
  const { request, createClient } = await startServer();
  assert.deepEqual(await (await request("/api/votes")).json(), {
    votes: 0,
    hasVoted: false,
  });
  const firstVote = await request("/api/votes", { method: "POST" });
  assert.equal(firstVote.status, 200);
  assert.deepEqual(await firstVote.json(), { votes: 1, hasVoted: true });

  const repeatedVote = await request("/api/votes", { method: "POST" });
  assert.equal(repeatedVote.status, 409);
  assert.deepEqual(await repeatedVote.json(), {
    error: "This browser has already voted.",
    votes: 1,
    hasVoted: true,
  });

  const anotherBrowser = createClient();
  assert.deepEqual(await (await anotherBrowser("/api/votes")).json(), {
    votes: 1,
    hasVoted: false,
  });
  assert.equal(
    (await anotherBrowser("/api/votes", { method: "POST" })).status,
    200,
  );
});

test("requires an administrator session to update complaint status", async () => {
  const { request, pool } = await startServer();
  const complaintResponse = await submitComplaint(request);
  const { id } = await complaintResponse.json();
  assert.equal((await request("/api/admin/complaints")).status, 401);

  const invalidLogin = await request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ username: adminCredentials.username, password: "wrong" }),
  });
  assert.equal(invalidLogin.status, 401);

  const login = await request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({
      username: adminCredentials.username,
      password: adminCredentials.password,
    }),
  });
  assert.equal(login.status, 200);
  assert.match(login.headers.get("set-cookie"), /HttpOnly; SameSite=Strict/);
  assert.deepEqual(await (await request("/api/admin/session")).json(), {
    authenticated: true,
  });

  const list = await request("/api/admin/complaints");
  assert.equal(list.status, 200);
  assert.equal((await list.json()).complaints[0].id, id);

  const invalidStatus = await request(`/api/admin/complaints/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: "Fake Status" }),
  });
  assert.equal(invalidStatus.status, 400);

  const updated = await request(`/api/admin/complaints/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: "Resolved" }),
  });
  assert.deepEqual(await updated.json(), { id, status: "Resolved" });
  assert.equal(
    (await pool.query("SELECT status FROM complaints WHERE id = $1", [id])).rows[0]
      .status,
    "Resolved",
  );
  assert.deepEqual(await (await request("/api/complaints/" + id)).json(), {
    id,
    status: "Resolved",
  });

  await request("/api/admin/logout", { method: "POST" });
  assert.equal((await request("/api/admin/complaints")).status, 401);
});
