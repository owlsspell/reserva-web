import { Clock } from './clock.service';

/**
 * FakeClock extending Clock for testing time-dependent logic (like countdowns and holds).
 * It allows setting an initial time, getting `now()` / `nowTimestamp()`, and advancing time by milliseconds.
 */
export class FakeClock extends Clock {
  private currentTime: Date;

  constructor(initialTime: Date | string | number = new Date()) {
    super();
    this.currentTime = new Date(initialTime);
  }

  override now(): Date {
    return new Date(this.currentTime);
  }

  override nowTimestamp(): number {
    return this.currentTime.getTime();
  }

  set(time: Date | string | number): void {
    this.currentTime = new Date(time);
  }

  advance(ms: number): void {
    this.currentTime = new Date(this.currentTime.getTime() + ms);
  }
}

