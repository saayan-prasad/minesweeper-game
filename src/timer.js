// A stopwatch for timing a game. `now` returns the current time in milliseconds;
// tests pass in a fake one.

export class Stopwatch {
  #now;
  #startedAt = null;
  #stoppedAt = null;

  constructor(now = () => performance.now()) {
    this.#now = now;
  }

  get running() {
    return this.#startedAt !== null && this.#stoppedAt === null;
  }

  // Starting twice, or after stopping, does nothing.
  start() {
    if (this.#startedAt === null) this.#startedAt = this.#now();
  }

  stop() {
    if (this.running) this.#stoppedAt = this.#now();
  }

  elapsedMs() {
    if (this.#startedAt === null) return 0;
    return (this.#stoppedAt ?? this.#now()) - this.#startedAt;
  }
}

// Whole seconds as three digits, stopping at 999.
export function formatSeconds(ms) {
  return String(Math.min(999, Math.floor(ms / 1000))).padStart(3, '0');
}
