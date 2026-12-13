import { FarewellEvent, FarewellMessage } from "../models/Farewell.js";
export async function getFarewell(req, res) {
  const event = await FarewellEvent.findOne().lean();
  const messages = await FarewellMessage.find({ approved: true }).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ event, messages });
}
export async function postMessage(req, res) {
  const author = String(req.body.author || "").trim().slice(0,60);
  const message = String(req.body.message || "").trim().slice(0,500);
  if (author.length < 2 || message.length < 2) return res.status(400).json({ error: "Enter your name and a message." });
  await FarewellMessage.create({ author, message });
  res.status(201).json({ message: "Your wish was submitted for approval." });
}
export async function updateEvent(req, res) {
  const allowed = ["title", "date", "venue", "description", "schedule", "gallery"];
  const data = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
  const event = await FarewellEvent.findOneAndUpdate({}, data, { upsert: true, new: true, runValidators: true });
  res.json({ event });
}
export async function moderateMessage(req, res) {
  const doc = await FarewellMessage.findByIdAndUpdate(req.params.id, { approved: Boolean(req.body.approved) }, { new: true });
  if (!doc) return res.status(404).json({ error: "Message not found" });
  res.json({ message: doc });
}
