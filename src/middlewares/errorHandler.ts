import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors";
import { ErrorType } from "../errors";
import { transformError } from "../errors/transformError";
import { logger } from "../utils/logger";
import { apiError } from "../utils/apiResponse";

export const errorHandler = (
  _err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const err = transformError(_err);
  const isProduction = process.env.NODE_ENV === "production";

  let statusCode = 500;
  let code = "INTERNAL_ERROR";
  let message = "Something went wrong";
  let details: unknown = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;

    // 🔐 SECURITY RULE
    if (isProduction && err.type === ErrorType.PROGRAMMING) {
      message = "Internal server error";
      details = undefined;
      logger.error(`[BUG] ${err.message}`, {
        stack: err.stack,
        path: req.originalUrl,
      });
    } else {
      message = err.message;
      details = err.details;

      if (err.type === ErrorType.INFRASTRUCTURE) {
        logger.error(`[INFRA] ${err.message}`, { details: err.details });
      } else {
        logger.warn(`[OPERATIONAL] ${err.message}`, { code: err.code });
      }
    }
  } else {
    logger.error("UNHANDLED NON-APP ERROR:", err);

    if (!isProduction && err instanceof Error) {
      message = err.message;
    }
  }

  res
    .status(statusCode)
    .json(
      apiError(
        code,
        message,
        isProduction ? undefined : details,
        req.originalUrl,
      ),
    );
};
