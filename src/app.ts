import express from "express";
import userRoutes from "./routes/users.route";

const app = express();

app.use(express.json());

// Routes
app.use("/users", userRoutes);

export default app;
