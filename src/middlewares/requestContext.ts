import { AsyncLocalStorage } from "async_hooks";
import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";

type Context = {
  requestId: string;
};

const storage = new AsyncLocalStorage<Context>();

export const requestContext = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const context: Context = {
    requestId: crypto.randomUUID(),
  };

  storage.run(context, () => {
    res.setHeader("x-request-id", context.requestId);
    next();
  });
};

export const getContext = () => {
  return storage.getStore();
};
