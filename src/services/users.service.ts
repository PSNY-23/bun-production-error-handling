import { cache } from "../utils/cache";
import { dedupe } from "../utils/dedupe";
import { NotFoundError } from "../errors";

const fakeDBCall = async (id: string) => {
  // Simulate DB latency
  await new Promise((resolve) => setTimeout(resolve, 50));

  if (id === "123") {
    return { id: "123", name: "John Doe", email: "john@example.com" };
  }

  return null;
};

export const getUserById = async (id: string) => {
  const key = `user:${id}`;

  // cache first
  const cached = cache.get(key);
  if (cached) return cached;

  // dedupe DB calls
  const user = await dedupe(key, async () => {
    const data = await fakeDBCall(id);

    if (!data) throw new NotFoundError("User");

    cache.set(key, data, 60000);

    return data;
  });

  return user;
};
