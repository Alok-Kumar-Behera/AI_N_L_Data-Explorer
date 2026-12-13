export function notFound(req, res) { res.status(404).json({ error: "Route not found" }); }
export function errorHandler(err, req, res, next) {
  if (err?.code === "LIMIT_FILE_SIZE") return res.status(413).json({ error: "File exceeds upload limit" });
  if (err?.name === "ValidationError") return res.status(400).json({ error: "Invalid data" });
  console.error("Request failed:", err?.message || "unknown error");
  res.status(err.status || 500).json({ error: err.status ? err.message : "Internal server error" });
}
