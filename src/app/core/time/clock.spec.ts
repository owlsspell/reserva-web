import { FakeClock } from './fake-clock';

describe('FakeClock', () => {
  it('should return initial time', () => {
    const startTime = new Date('2026-01-01T00:00:00Z');
    const clock = new FakeClock(startTime);

    expect(clock.now().toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(clock.nowTimestamp()).toBe(startTime.getTime());
  });

  it('should advance time correctly', () => {
    const startTime = new Date('2026-01-01T00:00:00Z');
    const clock = new FakeClock(startTime);

    clock.advance(5000); // advance 5 seconds
    expect(clock.nowTimestamp()).toBe(startTime.getTime() + 5000);
  });

  it('should set time correctly', () => {
    const clock = new FakeClock('2026-01-01T00:00:00Z');
    clock.set('2026-06-01T12:00:00Z');

    expect(clock.now().toISOString()).toBe('2026-06-01T12:00:00.000Z');
  });
});
