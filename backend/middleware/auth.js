import jwt from "jsonwebtoken";
export function auth(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Authentication required" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch { return res.status(401).json({ error: "Invalid or expired session" }); }
}
export const adminOnly = (req, res, next) => req.user?.role === "admin" ? next() : res.status(403).json({ error: "Admin access required" });
