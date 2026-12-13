import axios from "axios";
import Dataset from "../models/Dataset.js";
import Analysis from "../models/Analysis.js";
export async function queryDataset(req, res) {
  const question = String(req.body.question || "").trim();
  if (!question || question.length > 1000) return res.status(400).json({ error: "Question must be 1–1000 characters" });
  const dataset = await Dataset.findOne({ _id: req.params.datasetId, owner: req.user.id }).lean();
  if (!dataset) return res.status(404).json({ error: "Dataset not found" });
  const base = process.env.AI_SERVICE_URL || "http://localhost:8000";
  const response = await axios.post(`${base}/analyze`, {
    question, columns: dataset.columns, rows: dataset.rows
  }, { timeout: Number(process.env.AI_TIMEOUT_SECONDS || 30) * 1000 });
  const saved = await Analysis.create({
    owner: req.user.id, dataset: dataset._id, question,
    plan: response.data.plan, result: response.data.result, explanation: response.data.explanation
  });
  res.json({ analysis: { id: saved.id, ...response.data, createdAt: saved.createdAt } });
}
export async function history(req, res) {
  const rows = await Analysis.find({ owner: req.user.id }).populate("dataset", "filename").sort({ createdAt: -1 }).limit(100).lean();
  res.json({ history: rows.map(a => ({ ...a, id: a._id, datasetName: a.dataset?.filename })) });
}
export async function historyOne(req, res) {
  const a = await Analysis.findOne({ _id: req.params.id, owner: req.user.id }).lean();
  if (!a) return res.status(404).json({ error: "Analysis not found" });
  res.json({ analysis: { ...a, id: a._id } });
}
export async function deleteHistory(req, res) {
  const deleted = await Analysis.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!deleted) return res.status(404).json({ error: "Analysis not found" });
  res.json({ message: "History record deleted" });
}
export async function clearHistory(req, res) {
  await Analysis.deleteMany({ owner: req.user.id });
  res.json({ message: "Analysis history cleared" });
}
