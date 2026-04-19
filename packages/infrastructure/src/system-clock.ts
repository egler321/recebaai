import type { ClockPort } from "@recebeai/application";

export class SystemClock implements ClockPort {
  now(): Date {
    return new Date();
  }
}
