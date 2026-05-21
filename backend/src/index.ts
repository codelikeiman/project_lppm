import "dotenv/config";
import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/prisma";
import { logger } from "./utils/logger";
import { notFound, errorHandler } from "./middlewares/error.middleware";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import periodeRoutes from "./routes/periode.routes";
import proposalRoutes from "./routes/proposal.routes";
import reviewerRoutes from "./routes/reviewer.routes";
import notificationRoutes from "./routes/notification.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import activityLogRoutes from "./routes/activityLog.routes";
import proposalDosenRoutes from "./routes/Proposaldosen.routes";
import laporanHarianRoutes from "./routes/laporanHarian.routes";

const app = express();
const PORT = process.env.PORT || 3000;

// ── Security ──────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ── Rate Limit ────────────────────────────────────
app.use(
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests, please try again later.",
    },
  }),
);

// ── Body Parser ───────────────────────────────────
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// ── Health ────────────────────────────────────────
app.get("/health", (_, res) => {
  res.json({
    success: true,
    message: "OK",
    timestamp: new Date().toISOString(),
  });
});

// ── Routes ────────────────────────────────────────
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/periode", periodeRoutes);
app.use("/api/v1/proposals", proposalRoutes);
app.use("/api/v1/dosen/proposals", proposalDosenRoutes);
app.use("/api/v1/mahasiswa/laporan-harian", laporanHarianRoutes);
app.use("/api/v1/reviewer", reviewerRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/activity-logs", activityLogRoutes);

// ── Error Handlers ────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────
async function bootstrap() {
  await connectDB();
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV}]`);
  });
}

bootstrap();

export default app;
