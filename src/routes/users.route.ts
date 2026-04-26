import { Router } from "express";
import { getUserById } from "../services/users.service";
import { asyncHandler } from "../middlewares/asyncHandler";
import { validate } from "../middlewares/validate";
import { getUserSchema } from "../schemas/user.schema";

const router = Router();

router.get("/:id", validate(getUserSchema) ,asyncHandler(getUserById));

export default router;
