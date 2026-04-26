import { Router } from "express";
import { getUser } from "../controllers/users.controller";
import { asyncHandler } from "../middlewares/asyncHandler";
import { validate } from "../middlewares/validate";
import { getUserSchema } from "../schemas/user.schema";

const router = Router();

router.get("/:id", validate(getUserSchema), asyncHandler(getUser));

export default router;
