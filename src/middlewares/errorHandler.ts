import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors";
import { ErrorType } from "../errors";

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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
    } else {
      message = err.message;
      details = err.details;
    }
  } else {
    console.error("UNHANDLED ERROR:", err);

    if (!isProduction && err instanceof Error) {
      message = err.message;
    }
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details: isProduction ? undefined : details,
      path: req.originalUrl,
    },
  });
};
