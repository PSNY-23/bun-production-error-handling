import express from "express";
import userRoutes from "./routes/users.route";
import { errorHandler } from "./middlewares/errorHandler";
import { timeoutMiddleware } from "./middlewares/timeout";
import { rateLimiter } from "./middlewares/rateLimit";
import { requestContext } from "./middlewares/requestContext";
import { notFoundHandler } from "./middlewares/notFoundHandler";

import { monitoringMiddleware } from "./middlewares/monitoring";

const app = express();

app.use(express.json());

// 📊 MONITORING & LOGGING
app.use(monitoringMiddleware);

// 🏥 HEALTH CHECK
app.get("/health", (req, res) => {
  res.json({
    status: "up",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
  });
});

// 🔐 Rate limit
app.use(rateLimiter);

// ⏱️ GLOBAL TIMEOUT
app.use(timeoutMiddleware(10000));

// 🧠 request tracking
app.use(requestContext);

// Routes
app.use("/users", userRoutes);

// ❗ NOT FOUND HANDLER
app.use(notFoundHandler);

// ❗ ALWAYS LAST
app.use(errorHandler);

export default app;
