import mongoose from "mongoose";
const datasetSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  filename: { type: String, required: true, maxlength: 180 },
  columns: [{ name: String, dtype: String }],
  rowCount: { type: Number, required: true },
  rows: { type: [mongoose.Schema.Types.Mixed], required: true },
  quality: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });
datasetSchema.index({ owner: 1, createdAt: -1 });
export default mongoose.model("Dataset", datasetSchema);
