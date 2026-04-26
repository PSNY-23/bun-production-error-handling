export const retry = async <T>(
  fn: () => Promise<T>,
  retries = 2,
  delay = 300,
): Promise<T> => {
  let lastError: any;

  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;

      // wait before retry
      if (i < retries) {
        await new Promise((res) => setTimeout(res, delay));
      }
    }
  }

  throw lastError;
};
