export const maskSensitiveData = (
  obj: any,
  keysToMask: string[] = ["password", "token", "authorization", "secret"],
): any => {
  if (!obj || typeof obj !== "object") return obj;

  const cloned = { ...obj };

  for (const key in cloned) {
    if (keysToMask.includes(key.toLowerCase())) {
      cloned[key] = "***MASKED***";
    } else if (typeof cloned[key] === "object") {
      cloned[key] = maskSensitiveData(cloned[key], keysToMask);
    }
  }

  return cloned;
};
