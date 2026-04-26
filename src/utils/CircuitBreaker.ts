type State = "CLOSED" | "OPEN" | "HALF_OPEN";

export class CircuitBreaker {
  private failures = 0;
  private state: State = "CLOSED";
  private lastFailureTime = 0;

  constructor(
    private failureThreshold = 5,
    private resetTimeout = 10000, // 10s
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    const now = Date.now();

    // 🔴 OPEN STATE → block requests
    if (
      this.state === "OPEN" &&
      now - this.lastFailureTime < this.resetTimeout
    ) {
      throw new Error("Service temporarily unavailable (circuit open)");
    }

    // 🟡 HALF OPEN → allow test request
    if (
      this.state === "OPEN" &&
      now - this.lastFailureTime >= this.resetTimeout
    ) {
      this.state = "HALF_OPEN";
    }

    try {
      const result = await fn();

      // success resets circuit
      this.reset();

      return result;
    } catch (err) {
      this.failures++;
      this.lastFailureTime = now;

      if (this.failures >= this.failureThreshold) {
        this.state = "OPEN";
      }

      throw err;
    }
  }

  private reset() {
    this.failures = 0;
    this.state = "CLOSED";
  }
}
