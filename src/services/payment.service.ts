import { retry } from "../utils/retry";
import { CircuitBreaker } from "../utils/CircuitBreaker";
import { ServiceUnavailableError } from "../errors";

const paymentBreaker = new CircuitBreaker();

const fakePaymentAPI = async () => {
  // simulate unstable API
  if (Math.random() < 0.7) {
    throw new Error("Payment API failed");
  }

  return { status: "success" };
};

export const processPayment = async () => {
  try {
    const result = await paymentBreaker.execute(() =>
      retry(() => fakePaymentAPI(), 2),
    );

    return result;
  } catch (err) {
    throw new ServiceUnavailableError("Payment service failed");
  }
};
