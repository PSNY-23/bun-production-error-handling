import { Router } from "express";
import { getUserById } from "../services/users.service";

const router = Router();

router.get("/:id", getUserById);

export default router;
