export class CircuitOpenError extends Error {
  readonly retryAfterMs: number;

  constructor(retryAfterMs: number) {
    super(`Circuit breaker open; retry after ${retryAfterMs}ms`);
    this.name = "CircuitOpenError";
    this.retryAfterMs = retryAfterMs;
  }
}

type CircuitBreakerOptions = {
  failureThreshold: number;
  successThreshold: number;
  openMs: number;
};

/**
 * Half-open allows probe traffic after cooldown; closes after consecutive successes.
 */
export class CircuitBreaker {
  private failures = 0;
  private successes = 0;
  private state: "closed" | "open" | "half-open" = "closed";
  private openedAt = 0;

  constructor(private readonly options: CircuitBreakerOptions) {}

  getState(): "closed" | "open" | "half-open" {
    return this.state;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "open") {
      const elapsed = Date.now() - this.openedAt;
      if (elapsed >= this.options.openMs) {
        this.state = "half-open";
        this.successes = 0;
      } else {
        throw new CircuitOpenError(this.options.openMs - elapsed);
      }
    }

    try {
      const result = await fn();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }

  private recordSuccess(): void {
    this.failures = 0;
    if (this.state === "half-open") {
      this.successes += 1;
      if (this.successes >= this.options.successThreshold) {
        this.state = "closed";
        this.successes = 0;
      }
    }
  }

  private recordFailure(): void {
    if (this.state === "half-open") {
      this.transitionOpen();
      return;
    }

    this.failures += 1;
    if (this.failures >= this.options.failureThreshold) {
      this.transitionOpen();
    }
  }

  private transitionOpen(): void {
    this.state = "open";
    this.openedAt = Date.now();
    this.failures = 0;
    this.successes = 0;
  }
}
