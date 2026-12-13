import { Router } from "express";
import { getFarewell, postMessage, updateEvent, moderateMessage } from "../controllers/farewellController.js";
import { auth, adminOnly } from "../middleware/auth.js";
const r = Router();
r.get("/", getFarewell); r.post("/messages", postMessage);
r.put("/event", auth, adminOnly, updateEvent); r.patch("/messages/:id", auth, adminOnly, moderateMessage);
export default r;
