import { ErrorType } from "./ErrorType";

export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public type: ErrorType;
  public details?: unknown;
  public isOperational: boolean;

  constructor(
    message: string,
    statusCode = 500,
    code = "INTERNAL_ERROR",
    type: ErrorType = ErrorType.OPERATIONAL,
    details?: unknown,
  ) {
    super(message);

    this.statusCode = statusCode;
    this.code = code;
    this.type = type;
    this.details = details;

    this.isOperational = type === ErrorType.OPERATIONAL;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}
