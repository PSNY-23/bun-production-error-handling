import { NotFoundError } from "../errors";
import { logger } from "../utils/logger";

export const getUserById = async (id: string) => {
  logger.info("Fetching user", { userId: id });

  const user = null;

  if (!user) {
    logger.error("User not found", { userId: id });
    throw new NotFoundError("User");
  }

  return user;
};
