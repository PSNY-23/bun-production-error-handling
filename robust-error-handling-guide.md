# Robust Error Handling Implementation Guide

This guide details the architecture of a production-grade error handling system. Each component is designed for maximum observability, security, and developer productivity.

---

## 1. Base Error Architecture (`AppError.ts`)

### Why?
Native JavaScript `Error` objects don't distinguish between **Operational Errors** (e.g., 404, validation) and **Programming Errors** (e.g., bugs, null pointers). Without this distinction, you can't safely automate which errors to show to users and which to hide.

### How?
Create a custom class that adds `statusCode`, `code`, and `type` metadata.

```typescript
export enum ErrorType {
  OPERATIONAL = "OPERATIONAL",
  PROGRAMMING = "PROGRAMMING",
  INFRASTRUCTURE = "INFRASTRUCTURE",
}

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code: string = "INTERNAL_ERROR",
    public type: ErrorType = ErrorType.OPERATIONAL,
    public details?: unknown
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}
```

### Application
```typescript
throw new AppError("Invalid API Key", 401, "UNAUTHORIZED");
```

### Solution
The system can now distinguish between "expected" failures and "unexpected" crashes, enabling secure error reporting.

---

## 2. Domain-Specific Errors (`domainErrors.ts`)

### Why?
Manually defining status codes and error codes in every file is error-prone. Domain errors provide a reusable, semantic API.

### How?
```typescript
export class NotFoundError extends AppError {
  constructor(resource = "Resource") {
    super(`${resource} not found`, 404, "NOT_FOUND");
  }
}
```

### Application
```typescript
if (!user) throw new NotFoundError("User");
```

### Solution
Enforces consistency across the entire API and reduces boilerplate code in services.

---

## 3. Error Transformation Layer (`transformError.ts`)

### Why?
Libraries like Mongoose or Zod throw their own specific errors. If you don't normalize them, they bypass your error logic and return inconsistent responses.

### How?
Create a "Normalizer" that catches these specific instances and wraps them in an `AppError`.

```typescript
export const transformError = (err: any): any => {
  if (err instanceof ZodError) return new ValidationError("Validation failed", err.issues);
  if (err.code === 11000) return new AppError("Already exists", 409, "CONFLICT");
  return err;
};
```

### Application
Call this at the very beginning of your Global Error Handler.

### Solution
Guarantees that **100%** of errors sent to the client follow your standardized JSON structure.

---

## 4. The Async Handler Wrapper (`asyncHandler.ts`)

### Why?
Express 4 does not automatically catch errors in `async` functions. Without a wrapper, you must use `try-catch` in every route, leading to messy code.

### How?
```typescript
export const asyncHandler = (fn: Function) => 
  (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
```

### Application
```typescript
router.get("/:id", asyncHandler(getUser));
```

### Solution
Ensures all async errors reach the global handler without needing a single `try-catch` in your controllers.

---

## 5. Standardized API Responses (`apiResponse.ts`)

### Why?
Consistency is king in API design. If some routes return `{ data: ... }` and others return `{ result: ... }`, your frontend team will struggle.

### How?
```typescript
export const apiResponse = (data: any, message = "success") => ({
  success: true,
  message,
  data,
});

export const apiError = (code: string, message: string, details?: any, path?: string) => ({
  success: false,
  error: { code, message, details, path },
});
```

### Application
```typescript
res.json(apiResponse(user));
```

### Solution
Provides a predictable contract for the frontend, making API consumption seamless.

---

## 6. Global Error Handler Middleware (`errorHandler.ts`)

### Why?
You need a single place to log errors, mask sensitive bug details in production, and format the final response.

### How?
```typescript
export const errorHandler = (err: any, req: any, res: any, next: any) => {
  const normalizedErr = transformError(err);
  const isProduction = process.env.NODE_ENV === "production";

  // 🔐 Security: Hide stack traces and internal bug names in production
  const message = (isProduction && normalizedErr.type === ErrorType.PROGRAMMING)
    ? "Internal server error"
    : normalizedErr.message;

  logger.error(message, { stack: err.stack, path: req.originalUrl });

  res.status(normalizedErr.statusCode).json(
    apiError(normalizedErr.code, message, normalizedErr.details, req.originalUrl)
  );
};
```

### Solution
Centralizes security, logging, and response formatting.

---

## 7. Request Context & Traceability (`requestContext.ts`)

### Why?
When an error happens, you need to know which request caused it. Passing a `requestId` through 10 function layers is impossible to maintain.

### How?
Use `AsyncLocalStorage` to store context that is accessible anywhere in the call stack.

```typescript
const storage = new AsyncLocalStorage();
export const requestContext = (req, res, next) => {
  const context = { requestId: crypto.randomUUID() };
  storage.run(context, next);
};
```

### Application
Used by the `logger` to automatically attach the `requestId` to every log entry.

### Solution
Enables **Correlation IDs**: you can now search your logs for a single ID and see the entire lifecycle of a request.

---

## 8. Monitoring & Observability (`monitoring.ts`)

### Why?
Errors are only half the story. You also need to know about slow requests (latency) and high failure rates.

### How?
```typescript
export const monitoringMiddleware = (req: any, res: any, next: any) => {
  const start = process.hrtime();
  res.on("finish", () => {
    const diff = process.hrtime(start);
    const duration = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
    logger.info(`HTTP ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
  });
  next();
};
```

### Solution
Provides real-time visibility into the performance and health of your API.

---

## 9. Resilience: Retry & Circuit Breaker

### Why?
External services fail.
- **Retry**: Fixes temporary network blips.
- **Circuit Breaker**: Prevents your server from hanging when an external dependency is down.

### Application
```typescript
const result = await breaker.execute(() => retry(() => callExternalAPI()));
```

### Solution
Transforms a "fragile" app into a "resilient" one that can survive and recover from downstream failures.
