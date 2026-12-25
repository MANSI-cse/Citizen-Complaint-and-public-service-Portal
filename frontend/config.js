const localApi =
  ["localhost", "127.0.0.1"].includes(window.location.hostname) &&
  window.location.port === "5500";
const localApiHost =
  window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
const API_URL =
  window.CITIZEN_PORTAL_API_URL ||
  (localApi ? `http://${localApiHost}:3000` : window.location.origin);
