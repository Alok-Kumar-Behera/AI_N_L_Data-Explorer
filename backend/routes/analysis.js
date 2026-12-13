import { Router } from "express";
import { queryDataset, history, historyOne, deleteHistory, clearHistory } from "../controllers/analysisController.js";
const r = Router();
r.post("/:datasetId/query", queryDataset);
r.get("/history", history); r.delete("/history", clearHistory);
r.get("/history/:id", historyOne); r.delete("/history/:id", deleteHistory);
export default r;
