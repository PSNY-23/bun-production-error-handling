import { AppError, ValidationError } from "./index";
import { ZodError } from "zod";

/**
 * Transforms third-party errors (Zod, Mongoose, etc.) into standardized AppErrors
 */
export const transformError = (err: any): any => {
  // 1. Zod Validation Errors
  if (err instanceof ZodError) {
    return new ValidationError("Validation failed", err.issues);
  }

  // 2. Mongoose Duplicate Key Error
  if (err.code === 11000) {
    return new AppError("Resource already exists", 409, "CONFLICT");
  }

  // 3. Mongoose CastError (Invalid ID)
  if (err.name === "CastError") {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400, "BAD_REQUEST");
  }

  return err;
};
