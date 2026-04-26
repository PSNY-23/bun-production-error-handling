import { AppError } from "./AppError";
import { ErrorType } from "./ErrorType";

export class NotFoundError extends AppError {
  constructor(resource: string = "Resource") {
    super(`${resource} not found`, 404, "NOT_FOUND");
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, "VALIDATION_ERROR", ErrorType.OPERATIONAL, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = "Unauthorized") {
    super(message, 401, "UNAUTHORIZED");
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "Forbidden") {
    super(message, 403, "FORBIDDEN");
  }
}

export class GatewayTimeoutError extends AppError {
  constructor(message: string = "Gateway timeout") {
    super(message, 504, "GATEWAY_TIMEOUT");
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message: string = 'Service unavailable') {
    super(message, 404, 'SERVICE_UNAVAILABLE')
  }
}
