import { getContext } from "../middlewares/requestContext";
import { maskSensitiveData } from "./mask";

type LogLevel = "INFO" | "ERROR" | "WARN" | "DEBUG";

const format = (level: LogLevel, message: string, meta?: any) => {
  const context = getContext();

  return {
    level,
    message,
    requestId: context?.requestId,
    timestamp: new Date().toISOString(),
    meta: maskSensitiveData(meta),
  };
};

export const logger = {
  info: (msg: string, meta?: any) => {
    console.log(JSON.stringify(format("INFO", msg, meta)));
  },

  error: (msg: string, meta?: any) => {
    console.error(JSON.stringify(format("ERROR", msg, meta)));
  },

  warn: (msg: string, meta?: any) => {
    console.warn(JSON.stringify(format("WARN", msg, meta)));
  },

  debug: (msg: string, meta?: any) => {
    if (process.env.NODE_ENV !== "production") {
      console.debug(JSON.stringify(format("DEBUG", msg, meta)));
    }
  },
};
