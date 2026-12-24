"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { afterEach, test } = require("node:test");
const { createServer } = require("./server");

const servers = [];
const temporaryDirectories = [];
const allowedOrigin = "http://localhost:5500";

async function startServer() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "citizen-portal-test-"));
  const server = createServer({
    dataFile: path.join(directory, "data.json"),
    allowedOrigins: allowedOrigin,
  });
  temporaryDirectories.push(directory);
  servers.push(server);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return {
    dataFile: path.join(directory, "data.json"),
    baseUrl,
    request: (route, options = {}) =>
      fetch(`${baseUrl}${route}`, {
        ...options,
        headers: {
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          Origin: allowedOrigin,
          ...options.headers,
        },
      }),
  };
}

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise((resolve, reject) =>
          server.close((error) => (error ? reject(error) : resolve())),
        ),
    ),
  );
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("accepts, persists, and tracks a complaint without exposing its details", async () => {
  const { dataFile, request } = await startServer();
  const response = await request("/api/complaints", {
    method: "POST",
    body: JSON.stringify({
      name: "Test citizen",
      anonymous: false,
      areaType: "Rural",
      category: "Village Road",
      level: "District",
      description: "A section of the village road is damaged.",
      location: "Test village",
    }),
  });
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
  assert.equal(fs.statSync(dataFile).mode & 0o777, 0o600);

  const statsResponse = await request("/api/stats");
  assert.deepEqual(await statsResponse.json(), {
    total: 1,
    resolved: 0,
    pending: 1,
    common: "Village Road",
  });
  assert.equal(JSON.parse(fs.readFileSync(dataFile, "utf8")).complaints.length, 1);
});

test("rejects invalid input, oversized bodies, and disallowed browser origins", async () => {
  const { request } = await startServer();
  const invalid = await request("/api/complaints", {
    method: "POST",
    body: JSON.stringify({
      name: "Test citizen",
      anonymous: false,
      areaType: "Rural",
      category: "Not a supported category",
      level: "District",
      description: "A section of the village road is damaged.",
      location: "",
    }),
  });
  assert.equal(invalid.status, 400);

  const incorrectContentType = await request("/api/complaints", {
    method: "POST",
    headers: { "Content-Type": "application/jsonp" },
    body: "{}",
  });
  assert.equal(incorrectContentType.status, 415);

  const oversized = await request("/api/complaints", {
    method: "POST",
    body: JSON.stringify({ description: "x".repeat(17_000) }),
  });
  assert.equal(oversized.status, 413);

  const disallowed = await request("/api/stats", {
    headers: { Origin: "https://untrusted.example" },
  });
  assert.equal(disallowed.status, 403);
});

test("stores anonymous complaints without a submitted name and rejects wildcard CORS", async () => {
  const { dataFile, request } = await startServer();
  const response = await request("/api/complaints", {
    method: "POST",
    body: JSON.stringify({
      name: "",
      anonymous: true,
      areaType: "Urban",
      category: "Traffic",
      level: "District",
      description: "Traffic signals are not working at the intersection.",
      location: "",
    }),
  });
  assert.equal(response.status, 201);
  const saved = JSON.parse(fs.readFileSync(dataFile, "utf8"));
  assert.equal(saved.complaints[0].name, "");
  assert.throws(
    () => createServer({ dataFile: path.join(os.tmpdir(), "unused.json"), allowedOrigins: "*" }),
    /exact HTTP or HTTPS origins/,
  );
});

test("only increments votes on POST and rejects unsupported methods", async () => {
  const { request } = await startServer();
  assert.deepEqual(await (await request("/api/votes")).json(), { votes: 0 });
  assert.deepEqual(
    await (
      await request("/api/votes", {
        method: "POST",
        body: "{}",
      })
    ).json(),
    { votes: 1 },
  );
  assert.equal((await request("/api/votes", { method: "DELETE" })).status, 405);
});
