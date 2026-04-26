const inFlight = new Map<string, Promise<any>>();

export const dedupe = async <T>(
  key: string,
  fn: () => Promise<T>,
): Promise<T> => {
  if (inFlight.has(key)) {
    return inFlight.get(key)!;
  }

  const promise = fn()
    .then((res) => {
      inFlight.delete(key);
      return res;
    })
    .catch((err) => {
      inFlight.delete(key);
      throw err;
    });

  inFlight.set(key, promise);

  return promise;
};
