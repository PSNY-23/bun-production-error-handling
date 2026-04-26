import { NotFoundError } from "../errors";

export const getUserById = async (id: string) => {
  // Fake DB
  const user = null;

  if (!user) {
    throw new NotFoundError("User"); // 🔥 Phase 1 usage
  }

  return user;
};
