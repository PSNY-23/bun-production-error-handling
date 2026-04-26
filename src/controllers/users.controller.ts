import type { Request, Response } from "express";
import { getUserById } from "../services/users.service";

export const getUser = async (req: Request, res: Response) => {
  const user = await getUserById(req.params.id as string);

  res.json({
    success: true,
    data: user,
  });
};
