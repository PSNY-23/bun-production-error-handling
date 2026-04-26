import { Router } from "express";
import { getUserById } from "../services/users.service";
import { asyncHandler } from "../middlewares/asyncHandler";

const router = Router();

router.get("/:id", asyncHandler(getUserById));

export default router;
