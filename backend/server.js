"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { Pool } = require("pg");

const MAX_BODY_BYTES = 16 * 1024;
const MAX_DESCRIPTION_LENGTH = 2000;
const CATEGORIES = {
  Rural: [
    "Water Supply",
    "Village Road",
    "Agriculture",
    "Health Center",
    "Food Distribution",
    "Electricity",
    "Sanitation",
  ],
  Urban: [
    "Traffic",
    "Garbage Management",
    "Public Transport",
    "Hospital",
    "Food Safety",
    "Electricity",
    "Building Infrastructure",
  ],
};
const LEVELS = ["Gram Panchayat", "District", "State", "Central"];
const STATUSES = ["Submitted", "Under Review", "In Process", "Resolved"];
const FRONTEND_DIRECTORY = path.join(__dirname, "../frontend");

function getAllowedOrigins(configuredOrigins) {
  const origins = configuredOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  for (const origin of origins) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error("ALLOWED_ORIGIN must contain exact HTTP or HTTPS origins.");
    }
    if (
      origin === "*" ||
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.origin !== origin
    ) {
      throw new Error("ALLOWED_ORIGIN must contain exact HTTP or HTTPS origins.");
    }
  }
  return new Set(origins);
}

function send(res, status, body, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'self'; img-src 'self' https://images.unsplash.com; style-src 'self'; script-src 'self'; connect-src 'self' https://localhost:* http://localhost:* http://127.0.0.1:*",
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
    headers.Vary = "Origin";
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

function sendStaticFile(req, res, file, contentType) {
  try {
    const content = fs.readFileSync(file);
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": content.length,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'self'; img-src 'self' https://images.unsplash.com; style-src 'self'; script-src 'self'; connect-src 'self' https://localhost:* http://localhost:* http://127.0.0.1:*",
    });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    res.writeHead(404);
    res.end();
  }
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Request body is too large"), { status: 413 }));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (size <= MAX_BODY_BYTES) resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", () => {
      reject(Object.assign(new Error("Could not read request body"), { status: 400 }));
    });
  });
}

async function readJsonBody(req) {
  const contentType = req.headers["content-type"]
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    throw Object.assign(new Error("Content-Type must be application/json"), {
      status: 415,
    });
  }
  let body;
  try {
    body = JSON.parse(await readRequestBody(req));
  } catch (error) {
    if (error.status) throw error;
    throw Object.assign(new Error("Invalid JSON"), { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw Object.assign(new Error("A JSON object is required"), { status: 400 });
  }
  return body;
}

function parseCookies(header = "") {
  return new Map(
    header.split(";").flatMap((part) => {
      const separator = part.indexOf("=");
      if (separator < 0) return [];
      return [
        [
          part.slice(0, separator).trim(),
          part.slice(separator + 1).trim(),
        ],
      ];
    }),
  );
}

function cookie(name, value, { maxAge, secure, path = "/", sameSite = "Lax" }) {
  return [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${path}`,
    "HttpOnly",
    `SameSite=${sameSite}`,
    `Max-Age=${maxAge}`,
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

function safeEqual(left, right) {
  const leftHash = crypto.createHash("sha256").update(String(left)).digest();
  const rightHash = crypto.createHash("sha256").update(String(right)).digest();
  return crypto.timingSafeEqual(leftHash, rightHash);
}

function signSession(expiresAt, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(String(expiresAt))
    .digest("base64url");
}

function isAdminSessionValid(req, secret) {
  const value = parseCookies(req.headers.cookie).get("admin_session");
  if (!value) return false;
  const [expiryText, signature, ...extra] = value.split(".");
  const expiresAt = Number(expiryText);
  return (
    extra.length === 0 &&
    Number.isSafeInteger(expiresAt) &&
    expiresAt > Date.now() &&
    typeof signature === "string" &&
    safeEqual(signature, signSession(expiresAt, secret))
  );
}

function voterHash(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function initializeDatabase(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS complaints (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      area_type TEXT NOT NULL,
      category TEXT NOT NULL,
      level TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Submitted', 'Under Review', 'In Process', 'Resolved')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS votes (
      voter_hash CHAR(64) PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

function createServer(options = {}) {
  const configuredOrigins =
    options.allowedOrigins ??
    process.env.ALLOWED_ORIGIN ??
    process.env.RENDER_EXTERNAL_URL ??
    "http://localhost:5500";
  const allowedOrigins = getAllowedOrigins(configuredOrigins);
  const adminUsername = options.adminUsername ?? process.env.ADMIN_USERNAME;
  const adminPassword = options.adminPassword ?? process.env.ADMIN_PASSWORD;
  const sessionSecret = options.sessionSecret ?? process.env.SESSION_SECRET;
  if (
    !adminUsername ||
    !adminPassword ||
    adminPassword.length < 12 ||
    !sessionSecret ||
    sessionSecret.length < 32
  ) {
    throw new Error(
      "Set ADMIN_USERNAME, an ADMIN_PASSWORD of at least 12 characters, and a SESSION_SECRET of at least 32 characters.",
    );
  }

  const pool =
    options.pool ||
    new Pool({
      connectionString: options.databaseUrl ?? process.env.DATABASE_URL,
    });
  const databaseReady = initializeDatabase(pool);
  const secureCookies =
    options.secureCookies ?? process.env.NODE_ENV === "production";

  const server = http.createServer(async (req, res) => {
    try {
      const requestUrl = new URL(req.url, "http://localhost");
      const origin = req.headers.origin;
      if (origin && !allowedOrigins.has(origin)) {
        return send(res, 403, { error: "Origin is not allowed" });
      }
      const requestOrigin = origin && allowedOrigins.has(origin) ? origin : null;

      if (req.method === "OPTIONS") {
        if (origin) {
          res.writeHead(204, {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Max-Age": "600",
            Vary: "Origin",
          });
          return res.end();
        }
        res.writeHead(204);
        return res.end();
      }

      if (
        req.method === "GET" &&
        ["/", "/index.html", "/config.js", "/script.js", "/style.css"].includes(
          requestUrl.pathname,
        )
      ) {
        const staticFiles = {
          "/": ["index.html", "text/html; charset=utf-8"],
          "/index.html": ["index.html", "text/html; charset=utf-8"],
          "/config.js": ["config.js", "text/javascript; charset=utf-8"],
          "/script.js": ["script.js", "text/javascript; charset=utf-8"],
          "/style.css": ["style.css", "text/css; charset=utf-8"],
        };
        const [filename, contentType] = staticFiles[requestUrl.pathname];
        return sendStaticFile(
          req,
          res,
          path.join(FRONTEND_DIRECTORY, filename),
          contentType,
        );
      }

      if (req.method === "GET" && requestUrl.pathname === "/healthz") {
        await databaseReady;
        return send(res, 200, { status: "ok" }, requestOrigin);
      }

      await databaseReady;

      if (req.method === "GET" && requestUrl.pathname === "/api/stats") {
        const result = await pool.query(`
          SELECT
            COUNT(*)::int AS total,
            COUNT(CASE WHEN status = 'Resolved' THEN 1 END)::int AS resolved,
            (COUNT(*) - COUNT(CASE WHEN status = 'Resolved' THEN 1 END))::int AS pending
          FROM complaints
        `);
        const commonResult = await pool.query(`
          SELECT category
          FROM complaints
          GROUP BY category
          ORDER BY COUNT(*) DESC, category ASC
          LIMIT 1
        `);
        return send(
          res,
          200,
          {
            ...result.rows[0],
            common: commonResult.rows[0]?.category || "None yet",
          },
          requestOrigin,
        );
      }

      if (requestUrl.pathname === "/api/votes") {
        const cookies = parseCookies(req.headers.cookie);
        const token = cookies.get("vote_token") || crypto.randomBytes(32).toString("base64url");
        if (!cookies.has("vote_token")) {
          res.setHeader(
            "Set-Cookie",
            cookie("vote_token", token, {
              maxAge: 60 * 60 * 24 * 365,
              secure: secureCookies,
            }),
          );
        }
        if (req.method === "GET") {
          const [totalResult, voteResult] = await Promise.all([
            pool.query("SELECT COUNT(*)::int AS votes FROM votes"),
            pool.query("SELECT 1 FROM votes WHERE voter_hash = $1", [voterHash(token)]),
          ]);
          return send(
            res,
            200,
            {
              votes: totalResult.rows[0].votes,
              hasVoted: voteResult.rowCount > 0,
            },
            requestOrigin,
          );
        }
        if (req.method === "POST") {
          const inserted = await pool.query(
            "INSERT INTO votes (voter_hash) VALUES ($1) ON CONFLICT DO NOTHING RETURNING voter_hash",
            [voterHash(token)],
          );
          const totalResult = await pool.query("SELECT COUNT(*)::int AS votes FROM votes");
          if (inserted.rowCount === 0) {
            return send(
              res,
              409,
              {
                error: "This browser has already voted.",
                votes: totalResult.rows[0].votes,
                hasVoted: true,
              },
              requestOrigin,
            );
          }
          return send(
            res,
            200,
            { votes: totalResult.rows[0].votes, hasVoted: true },
            requestOrigin,
          );
        }
      }

      if (req.method === "POST" && requestUrl.pathname === "/api/complaints") {
        const input = await readJsonBody(req);
        const name = typeof input.name === "string" ? input.name.trim() : "";
        const description =
          typeof input.description === "string" ? input.description.trim() : "";
        const location =
          typeof input.location === "string" ? input.location.trim() : "";
        if (
          !Object.hasOwn(CATEGORIES, input.areaType) ||
          !CATEGORIES[input.areaType].includes(input.category) ||
          !LEVELS.includes(input.level) ||
          typeof input.anonymous !== "boolean" ||
          (!input.anonymous && !name) ||
          name.length > 100 ||
          description.length < 10 ||
          description.length > MAX_DESCRIPTION_LENGTH ||
          location.length > 200
        ) {
          return send(
            res,
            400,
            { error: "Please provide valid complaint details" },
            requestOrigin,
          );
        }
        const id = crypto.randomUUID();
        const result = await pool.query(
          `INSERT INTO complaints
            (id, name, area_type, category, level, description, location, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'Submitted')
           RETURNING id, status`,
          [
            id,
            input.anonymous ? "" : name,
            input.areaType,
            input.category,
            input.level,
            description,
            location,
          ],
        );
        return send(res, 201, result.rows[0], requestOrigin);
      }

      const complaintId = requestUrl.pathname.match(
        /^\/api\/complaints\/([0-9a-f-]{36})$/i,
      )?.[1];
      if (req.method === "GET" && complaintId) {
        const result = await pool.query(
          "SELECT id, status FROM complaints WHERE id = $1",
          [complaintId],
        );
        return result.rowCount
          ? send(res, 200, result.rows[0], requestOrigin)
          : send(res, 404, { error: "Complaint not found" }, requestOrigin);
      }

      if (req.method === "POST" && requestUrl.pathname === "/api/admin/login") {
        const input = await readJsonBody(req);
        if (
          typeof input.username !== "string" ||
          typeof input.password !== "string" ||
          !safeEqual(input.username, adminUsername) ||
          !safeEqual(input.password, adminPassword)
        ) {
          return send(res, 401, { error: "Invalid username or password" }, requestOrigin);
        }
        const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
        res.setHeader(
          "Set-Cookie",
          cookie("admin_session", `${expiresAt}.${signSession(expiresAt, sessionSecret)}`, {
            maxAge: 8 * 60 * 60,
            secure: secureCookies,
            path: "/api/admin",
            sameSite: "Strict",
          }),
        );
        return send(res, 200, { authenticated: true }, requestOrigin);
      }

      if (requestUrl.pathname.startsWith("/api/admin/")) {
        if (req.method === "POST" && requestUrl.pathname === "/api/admin/logout") {
          res.setHeader(
            "Set-Cookie",
            cookie("admin_session", "", {
              maxAge: 0,
              secure: secureCookies,
              path: "/api/admin",
              sameSite: "Strict",
            }),
          );
          return send(res, 200, { authenticated: false }, requestOrigin);
        }
        if (req.method === "GET" && requestUrl.pathname === "/api/admin/session") {
          return send(
            res,
            200,
            { authenticated: isAdminSessionValid(req, sessionSecret) },
            requestOrigin,
          );
        }
        if (!isAdminSessionValid(req, sessionSecret)) {
          return send(res, 401, { error: "Administrator login required" }, requestOrigin);
        }
        if (req.method === "GET" && requestUrl.pathname === "/api/admin/complaints") {
          const result = await pool.query(`
            SELECT id, name, area_type AS "areaType", category, level, description,
              location, status, created_at AS "createdAt", updated_at AS "updatedAt"
            FROM complaints
            ORDER BY created_at DESC
          `);
          return send(res, 200, { complaints: result.rows }, requestOrigin);
        }
        const statusComplaintId = requestUrl.pathname.match(
          /^\/api\/admin\/complaints\/([0-9a-f-]{36})\/status$/i,
        )?.[1];
        if (req.method === "PATCH" && statusComplaintId) {
          const input = await readJsonBody(req);
          if (!STATUSES.includes(input.status)) {
            return send(res, 400, { error: "Please choose a valid complaint status" }, requestOrigin);
          }
          const result = await pool.query(
            `UPDATE complaints SET status = $1, updated_at = NOW()
             WHERE id = $2 RETURNING id, status`,
            [input.status, statusComplaintId],
          );
          return result.rowCount
            ? send(res, 200, result.rows[0], requestOrigin)
            : send(res, 404, { error: "Complaint not found" }, requestOrigin);
        }
      }

      const pathIsKnown =
        requestUrl.pathname === "/api/stats" ||
        requestUrl.pathname === "/api/votes" ||
        requestUrl.pathname === "/api/complaints" ||
        requestUrl.pathname.startsWith("/api/complaints/") ||
        requestUrl.pathname.startsWith("/api/admin/");
      return send(
        res,
        pathIsKnown ? 405 : 404,
        { error: pathIsKnown ? "Method not allowed" : "Not found" },
        requestOrigin,
      );
    } catch (error) {
      if (error.status) {
        return send(res, error.status, { error: error.message }, req.headers.origin);
      }
      console.error("Portal request failed:", error.message);
      return send(
        res,
        500,
        { error: "The request could not be completed" },
        req.headers.origin,
      );
    }
  });
  server.databaseReady = databaseReady;
  server.pool = pool;
  return server;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error("PORT must be an integer between 0 and 65535.");
    process.exitCode = 1;
  } else {
    let server;
    try {
      server = createServer();
      server.databaseReady
        .then(() => {
          server.listen(port, process.env.HOST || "0.0.0.0", () => {
            console.log(`Citizen portal listening on port ${server.address().port}`);
          });
          const shutdown = () => {
            server.close((error) => {
              if (error) {
                console.error("Could not stop the portal server:", error.message);
                process.exitCode = 1;
              }
              server.pool
                .end()
                .catch((poolError) => {
                  console.error("Could not close the portal database:", poolError.message);
                  process.exitCode = 1;
                });
            });
          };
          process.once("SIGINT", shutdown);
          process.once("SIGTERM", shutdown);
        })
        .catch((error) => {
          console.error("Could not initialize the portal database:", error.message);
          process.exitCode = 1;
        });
    } catch (error) {
      console.error("Could not start citizen portal:", error.message);
      process.exitCode = 1;
    }
  }
}

module.exports = { createServer };
