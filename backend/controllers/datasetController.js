import Dataset from "../models/Dataset.js";
import { parseDataset } from "../services/datasetParser.js";
export async function upload(req, res) {
  if (!req.file) return res.status(400).json({ error: "Choose a CSV or XLSX file" });
  const parsed = parseDataset(req.file.buffer, req.file.originalname);
  const dataset = await Dataset.create({ owner: req.user.id, filename: req.file.originalname.replace(/[^\w.\- ]/g, "_").slice(0,180), ...parsed });
  res.status(201).json({ dataset: { id: dataset.id, filename: dataset.filename, columns: dataset.columns, rowCount: dataset.rowCount, quality: dataset.quality, preview: dataset.rows.slice(0, 10), createdAt: dataset.createdAt } });
}
export async function list(req, res) {
  const docs = await Dataset.find({ owner: req.user.id }).select("filename columns rowCount quality createdAt").sort({ createdAt: -1 }).lean();
  res.json({ datasets: docs.map(d => ({ ...d, id: d._id })) });
}
export async function getOne(req, res) {
  const d = await Dataset.findOne({ _id: req.params.id, owner: req.user.id }).lean();
  if (!d) return res.status(404).json({ error: "Dataset not found" });
  res.json({ dataset: { ...d, id: d._id, preview: d.rows.slice(0, 30) } });
}
export async function remove(req, res) {
  const d = await Dataset.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!d) return res.status(404).json({ error: "Dataset not found" });
  res.json({ message: "Dataset deleted" });
}
