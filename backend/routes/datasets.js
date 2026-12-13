import { Router } from "express";
import multer from "multer";
import { upload, list, getOne, remove } from "../controllers/datasetController.js";
const r = Router();
const max = Number(process.env.MAX_UPLOAD_MB || 10) * 1024 * 1024;
const storage = multer.memoryStorage();
const parser = multer({ storage, limits: { fileSize: max, files: 1 } });
r.get("/", list); r.post("/", parser.single("file"), (req,res,next) => {
  if (req.file && !/\.(csv|xlsx)$/i.test(req.file.originalname)) return res.status(400).json({error:"Only CSV and XLSX files are accepted"});
  next();
}, upload);
r.get("/:id", getOne); r.delete("/:id", remove);
export default r;
