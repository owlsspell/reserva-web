import { Injectable } from '@angular/core';

export abstract class Clock {
  abstract now(): Date;
  abstract nowTimestamp(): number;
}

@Injectable({
  providedIn: 'root',
})
export class SystemClock extends Clock {
  override now(): Date {
    return new Date();
  }

  override nowTimestamp(): number {
    return Date.now();
  }
}
