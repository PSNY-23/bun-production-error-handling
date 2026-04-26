import type { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

/**
 * Middleware to log request duration and status code
 */
export const monitoringMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const start = process.hrtime();

  res.on("finish", () => {
    const diff = process.hrtime(start);
    const durationInMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
    const statusCode = res.statusCode;

    const logMsg = `HTTP ${req.method} ${req.originalUrl} - ${statusCode} (${durationInMs}ms)`;

    if (statusCode >= 500) {
      logger.error(logMsg);
    } else if (statusCode >= 400) {
      logger.warn(logMsg);
    } else {
      logger.info(logMsg);
    }
  });

  next();
};
