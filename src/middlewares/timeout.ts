import type { Request, Response, NextFunction } from "express";
import { GatewayTimeoutError } from "../errors/domainErrors";

export const timeoutMiddleware = (ms = 10000) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const timer = setTimeout(() => {
      if (!res.headersSent) {
        next(new GatewayTimeoutError("Request timed out"));
      }
    }, ms);

    res.on("finish", () => clearTimeout(timer));
    res.on("close", () => clearTimeout(timer));

    next();
  };
};
