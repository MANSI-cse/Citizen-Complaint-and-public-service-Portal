const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const FILE = process.env.DATA_FILE || path.join(__dirname, "data.json");

const db = fs.existsSync(FILE)
  ? JSON.parse(fs.readFileSync(FILE, "utf8"))
  : { complaints: [], votes: 0 };
const save = () => fs.writeFileSync(FILE, JSON.stringify(db, null, 2));

function send(res, code, body) {
  res.writeHead(code, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  });
  res.end(JSON.stringify(body));
}

function stats() {
  const total = db.complaints.length;
  const resolved = db.complaints.filter(c => c.status === "Resolved").length;
  const count = {};
  db.complaints.forEach(c => (count[c.category] = (count[c.category] || 0) + 1));
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  return { total, resolved, pending: total - resolved, common: top ? top[0] : "None yet" };
}

function create(res, raw) {
  let b;
  try { b = JSON.parse(raw); } catch { return send(res, 400, { error: "Invalid JSON" }); }
  const text = v => (typeof v === "string" ? v.trim().slice(0, 2000) : "");
  if (!["Rural", "Urban"].includes(b?.areaType) || !text(b.category) || !text(b.description)) {
    return send(res, 400, { error: "Area type, category and description are required" });
  }
  const complaint = {
    id: crypto.randomUUID(),
    name: b.anonymous ? "" : text(b.name),
    areaType: b.areaType,
    category: text(b.category),
    level: text(b.level),
    description: text(b.description),
    location: text(b.location),
    status: "Submitted",
    createdAt: new Date().toISOString(),
  };
  db.complaints.push(complaint);
  save();
  send(res, 201, { id: complaint.id, status: complaint.status });
}

http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (req.method === "OPTIONS") return send(res, 200, {});
  if (req.method === "GET" && url === "/api/stats") return send(res, 200, stats());
  if (url === "/api/votes") {
    if (req.method === "POST") { db.votes++; save(); }
    return send(res, 200, { votes: db.votes });
  }
  if (req.method === "GET" && url.startsWith("/api/complaints/")) {
    const c = db.complaints.find(x => x.id === url.split("/")[3]);
    return c ? send(res, 200, { id: c.id, status: c.status })
             : send(res, 404, { error: "Complaint not found" });
  }
  if (req.method === "POST" && url === "/api/complaints") {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 20000) req.destroy();
    });
    req.on("end", () => create(res, raw));
    return;
  }
  send(res, 404, { error: "Not found" });
}).listen(PORT, () => console.log("API running on port " + PORT));
