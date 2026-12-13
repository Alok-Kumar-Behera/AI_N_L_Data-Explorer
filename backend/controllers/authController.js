import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { registerSchema, loginSchema } from "../validators/auth.js";
const issue = user => jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Enter a valid name, email and password (8–72 characters)." });
  const { name, email, password } = parsed.data;
  if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ error: "An account with this email already exists." });
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json({ token: issue(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid email or password" });
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ error: "Invalid email or password" });
  res.json({ token: issue(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
export async function me(req, res) {
  const user = await User.findById(req.user.id).select("name email role");
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
