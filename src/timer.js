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

// Minutes and seconds, like 1:09, stopping at 99:59.
export function formatTime(ms) {
  const seconds = Math.min(99 * 60 + 59, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

// A finishing time with tenths: "42.3 seconds" under a minute, "1:09.4" after that.
export function formatFinishTime(ms) {
  const tenths = Math.floor(ms / 100);
  if (tenths < 600) return `${(tenths / 10).toFixed(1)} seconds`;
  return `${formatTime(ms)}.${tenths % 10}`;
}
