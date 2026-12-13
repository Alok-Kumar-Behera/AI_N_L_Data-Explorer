import mongoose from "mongoose";
const eventSchema = new mongoose.Schema({
  title: { type: String, default: "Farewell Celebration" },
  date: Date, venue: String, description: String,
  schedule: [{ time: String, title: String, description: String }],
  gallery: [{ url: String, caption: String }]
}, { timestamps: true });
const messageSchema = new mongoose.Schema({
  author: { type: String, required: true, maxlength: 60 },
  message: { type: String, required: true, maxlength: 500 },
  approved: { type: Boolean, default: false }
}, { timestamps: true });
export const FarewellEvent = mongoose.model("FarewellEvent", eventSchema);
export const FarewellMessage = mongoose.model("FarewellMessage", messageSchema);
