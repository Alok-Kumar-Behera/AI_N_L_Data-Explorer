import mongoose from "mongoose";
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  dataset: { type: mongoose.Schema.Types.ObjectId, ref: "Dataset", required: true },
  question: { type: String, required: true, maxlength: 1000 },
  plan: mongoose.Schema.Types.Mixed,
  result: mongoose.Schema.Types.Mixed,
  explanation: { type: String, maxlength: 5000 }
}, { timestamps: true });
schema.index({ owner: 1, createdAt: -1 });
export default mongoose.model("Analysis", schema);
