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

// Trust Vercel proxy
app.set("trust proxy", 1);

app.disable("x-powered-by");
app.use(helmet());

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  "https://ai-n-l-data-explorer-ijd7.vercel.app",
  ...(process.env.CLIENT_ORIGIN || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean)
];

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error("CORS blocked origin:", origin);
    return callback(new Error("Origin not allowed"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
};

// Apply CORS before API routes
app.use(cors(corsOptions));

// Request body parsing
app.use(express.json({ limit: "1mb" }));

// General API rate limiter
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Authentication rate limiter
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Database connection handling
let dbConnectionPromise;

async function ensureDB(req, res, next) {
  try {
    if (!dbConnectionPromise) {
      dbConnectionPromise = connectDB().catch(error => {
        dbConnectionPromise = null;
        throw error;
      });
    }

    await dbConnectionPromise;
    next();
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(503).json({
      error: "Database connection unavailable"
    });
  }
}

// API routes
app.use("/api/auth", ensureDB, authRoutes);
app.use("/api/datasets", ensureDB, auth, datasetRoutes);
app.use("/api/analysis", ensureDB, auth, analysisRoutes);
app.use("/api/farewell", farewellRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Local development server
const port = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`API listening on ${port}`);
  });
}

// Export Express app for Vercel
export default app;