import express from "express";
import userRoutes from "./routes/users.route";
import { errorHandler } from "./middlewares/errorHandler";
import { timeoutMiddleware } from "./middlewares/timeout";
import { rateLimiter } from "./middlewares/rateLimit";
import { requestContext } from "./middlewares/requestContext";

const app = express();

app.use(express.json());

// 🔐 Rate limit (VERY EARLY in pipeline)
app.use(rateLimiter);

// ⏱️ GLOBAL TIMEOUT (important placement)
app.use(timeoutMiddleware(10000)); // 10s limit

// 🧠 request tracking (VERY IMPORTANT)
app.use(requestContext);



// Routes
app.use("/users", userRoutes);



// ❗ ALWAYS LAST
app.use(errorHandler);


export default app;
