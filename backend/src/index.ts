import "dotenv/config";
import "express-async-errors";
import express, { Application, Request, Response } from "express";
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
import exportRoutes from "./routes/export.routes"; // ← BARU

const app: Application = express();

const getEnvNumber = (value: string | undefined, fallback: number): number => {
  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) || parsedValue <= 0 ? fallback : parsedValue;
};

const config = {
  port: getEnvNumber(process.env.PORT, 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  rateLimitWindowMs: getEnvNumber(
    process.env.RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000,
  ),
  rateLimitMax: getEnvNumber(process.env.RATE_LIMIT_MAX, 500),
};

function registerSecurityMiddlewares(app: Application): void {
  app.use(helmet());

  app.use(
    cors({
      origin: config.corsOrigin,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  app.use(
    rateLimit({
      windowMs: config.rateLimitWindowMs,
      max: config.rateLimitMax,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: "Too many requests, please try again later.",
      },
    }),
  );
}

function registerParsers(app: Application): void {
  app.use(express.json({ limit: "10kb" }));
  app.use(express.urlencoded({ extended: true }));
}

function registerHealthCheck(app: Application): void {
  app.get("/health", (_req: Request, res: Response) => {
    res.json({
      success: true,
      message: "OK",
      timestamp: new Date().toISOString(),
    });
  });
}

function registerApiRoutes(app: Application): void {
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
  app.use("/api/v1/export", exportRoutes); // ← BARU
}

function registerErrorHandlers(app: Application): void {
  app.use(notFound);
  app.use(errorHandler);
}

function configureApp(app: Application): Application {
  registerSecurityMiddlewares(app);
  registerParsers(app);
  registerHealthCheck(app);
  registerApiRoutes(app);
  registerErrorHandlers(app);

  return app;
}

configureApp(app);

async function bootstrap(): Promise<void> {
  await connectDB();

  app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} [${config.nodeEnv}]`);
  });
}

bootstrap();

export default app;
