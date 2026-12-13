import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import datasetRoutes from "./routes/datasets.js";
import analysisRoutes from "./routes/analysis.js";
import farewellRoutes from "./routes/farewell.js";
import { auth } from "./middleware/auth.js";
import { notFound, errorHandler } from "./middleware/errors.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map(x => x.trim());
app.use(cors({
  origin(origin, cb) {
    if (!origin || origins.includes(origin)) return cb(null, true);
    cb(new Error("Origin not allowed"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
}));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false }));
app.get("/health", (req,res) => res.json({ status:"ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/datasets", auth, datasetRoutes);
app.use("/api/analysis", auth, analysisRoutes);
app.use("/api/farewell", farewellRoutes);
app.use(notFound); app.use(errorHandler);

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    if (!process.env.VERCEL) {
      app.listen(port, () => {
        console.log(`API listening on ${port}`);
      });
    }
  })
  .catch(err => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });

export default app;