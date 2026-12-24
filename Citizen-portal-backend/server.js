"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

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

function readDatabase(file) {
  if (!fs.existsSync(file)) return { complaints: [], votes: 0 };

  const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  if (
    !parsed ||
    !Array.isArray(parsed.complaints) ||
    !Number.isSafeInteger(parsed.votes) ||
    parsed.votes < 0 ||
    !parsed.complaints.every(
      (complaint) =>
        complaint &&
        typeof complaint === "object" &&
        typeof complaint.id === "string" &&
        typeof complaint.category === "string" &&
        typeof complaint.status === "string",
    )
  ) {
    throw new Error("The data file has an invalid format.");
  }
  return parsed;
}

function writeDatabase(file, data) {
  const temporaryFile = `${file}.${process.pid}.${crypto.randomUUID()}.tmp`;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    fs.writeFileSync(temporaryFile, JSON.stringify(data, null, 2), {
      encoding: "utf8",
      mode: 0o600,
      flag: "wx",
    });
    fs.renameSync(temporaryFile, file);
  } catch (error) {
    try {
      fs.unlinkSync(temporaryFile);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") throw cleanupError;
    }
    throw error;
  }
}

function send(res, status, body, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers.Vary = "Origin";
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

function complaintStats(database) {
  const total = database.complaints.length;
  const resolved = database.complaints.filter(
    (complaint) => complaint.status === "Resolved",
  ).length;
  const categories = new Map();
  for (const complaint of database.complaints) {
    categories.set(
      complaint.category,
      (categories.get(complaint.category) || 0) + 1,
    );
  }
  const common = [...categories.entries()].sort(
    ([categoryA, countA], [categoryB, countB]) =>
      countB - countA || categoryA.localeCompare(categoryB),
  )[0];
  return {
    total,
    resolved,
    pending: total - resolved,
    common: common ? common[0] : "None yet",
  };
}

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

function readRequestBody(req, res, origin, callback) {
  let size = 0;
  let rejected = false;
  const chunks = [];
  req.on("data", (chunk) => {
    if (rejected) return;
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      rejected = true;
      send(res, 413, { error: "Request body is too large" }, origin);
      req.resume();
      return;
    }
    chunks.push(chunk);
  });
  req.on("end", () => {
    if (res.writableEnded) return;
    callback(Buffer.concat(chunks).toString("utf8"));
  });
  req.on("error", () => {
    if (!res.headersSent) {
      send(res, 400, { error: "Could not read request body" }, origin);
    }
  });
}

function createServer(options = {}) {
  const dataFile = path.resolve(
    options.dataFile || path.join(__dirname, "data.json"),
  );
  const allowedOrigins = getAllowedOrigins(
    options.allowedOrigins ||
      process.env.ALLOWED_ORIGIN ||
      "http://localhost:5500",
  );
  let database = readDatabase(dataFile);

  return http.createServer((req, res) => {
    const requestUrl = new URL(req.url, "http://localhost");
    const origin = req.headers.origin;
    if (origin && !allowedOrigins.has(origin)) {
      return send(res, 403, { error: "Origin is not allowed" });
    }

    if (req.method === "OPTIONS") {
      if (origin) {
        res.writeHead(204, {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "600",
          Vary: "Origin",
        });
        return res.end();
      }
      res.writeHead(204);
      return res.end();
    }

    const requestOrigin = origin && allowedOrigins.has(origin) ? origin : null;
    if (req.method === "GET" && requestUrl.pathname === "/api/stats") {
      return send(res, 200, complaintStats(database), requestOrigin);
    }

    if (requestUrl.pathname === "/api/votes") {
      if (req.method === "GET") {
        return send(res, 200, { votes: database.votes }, requestOrigin);
      }
      if (req.method === "POST") {
        const updatedDatabase = { ...database, votes: database.votes + 1 };
        try {
          writeDatabase(dataFile, updatedDatabase);
          database = updatedDatabase;
          return send(res, 200, { votes: database.votes }, requestOrigin);
        } catch (error) {
          console.error("Could not save portal data:", error.code || "storage error");
          return send(res, 500, { error: "Could not save your vote" }, requestOrigin);
        }
      }
    }

    const complaintId = requestUrl.pathname.match(
      /^\/api\/complaints\/([0-9a-f-]{36})$/i,
    )?.[1];
    if (req.method === "GET" && complaintId) {
      const complaint = database.complaints.find(
        (entry) => entry.id === complaintId,
      );
      return complaint
        ? send(
            res,
            200,
            { id: complaint.id, status: complaint.status },
            requestOrigin,
          )
        : send(res, 404, { error: "Complaint not found" }, requestOrigin);
    }

    if (req.method === "POST" && requestUrl.pathname === "/api/complaints") {
      const contentType = req.headers["content-type"]
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase();
      if (contentType !== "application/json") {
        return send(
          res,
          415,
          { error: "Content-Type must be application/json" },
          requestOrigin,
        );
      }
      return readRequestBody(req, res, requestOrigin, (body) => {
        let input;
        try {
          input = JSON.parse(body);
        } catch {
          return send(res, 400, { error: "Invalid JSON" }, requestOrigin);
        }
        if (!input || typeof input !== "object" || Array.isArray(input)) {
          return send(res, 400, { error: "A complaint object is required" }, requestOrigin);
        }

        const areaType = input.areaType;
        const category = input.category;
        const name = typeof input.name === "string" ? input.name.trim() : "";
        const description =
          typeof input.description === "string" ? input.description.trim() : "";
        const level = input.level;
        const location =
          typeof input.location === "string" ? input.location.trim() : "";
        if (
          !Object.hasOwn(CATEGORIES, areaType) ||
          !CATEGORIES[areaType].includes(category) ||
          !LEVELS.includes(level) ||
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

        const complaint = {
          id: crypto.randomUUID(),
          name: input.anonymous ? "" : name,
          areaType,
          category,
          level,
          description,
          location,
          status: "Submitted",
          createdAt: new Date().toISOString(),
        };
        const updatedDatabase = {
          ...database,
          complaints: [...database.complaints, complaint],
        };
        try {
          writeDatabase(dataFile, updatedDatabase);
          database = updatedDatabase;
          return send(
            res,
            201,
            { id: complaint.id, status: complaint.status },
            requestOrigin,
          );
        } catch (error) {
          console.error("Could not save portal data:", error.code || "storage error");
          return send(
            res,
            500,
            { error: "Could not save your complaint" },
            requestOrigin,
          );
        }
      });
    }

    const pathIsKnown =
      requestUrl.pathname === "/api/stats" ||
      requestUrl.pathname === "/api/votes" ||
      requestUrl.pathname === "/api/complaints" ||
      requestUrl.pathname.startsWith("/api/complaints/");
    return send(
      res,
      pathIsKnown ? 405 : 404,
      { error: pathIsKnown ? "Method not allowed" : "Not found" },
      requestOrigin,
    );
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error("PORT must be an integer between 0 and 65535.");
    process.exitCode = 1;
  } else {
    const server = createServer();
    server.listen(port, process.env.HOST || "127.0.0.1", () => {
      console.log(`Citizen portal API listening on port ${server.address().port}`);
    });
    server.on("error", (error) => {
      console.error("Could not start citizen portal API:", error.message);
      process.exitCode = 1;
    });
  }
}

module.exports = { createServer };
