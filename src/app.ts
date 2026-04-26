import express from "express";
import userRoutes from "./routes/users.route";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

app.use(express.json());

// Routes
app.use("/users", userRoutes);



// ❗ ALWAYS LAST
app.use(errorHandler);


export default app;
