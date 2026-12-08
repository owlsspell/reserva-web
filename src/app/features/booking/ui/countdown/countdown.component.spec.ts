import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CountdownComponent } from './countdown.component';
import { Clock } from '../../../../core/time/clock.service';
import { FakeClock } from '../../../../core/time/fake-clock';

describe('CountdownComponent', () => {
  let fixture: ComponentFixture<CountdownComponent>;
  let component: CountdownComponent;
  let fakeClock: FakeClock;

  beforeEach(async () => {
    vi.useFakeTimers();
    fakeClock = new FakeClock('2026-01-01T12:00:00Z');

    await TestBed.configureTestingModule({
      imports: [CountdownComponent],
      providers: [{ provide: Clock, useValue: fakeClock }],
    }).compileComponents();

    fixture = TestBed.createComponent(CountdownComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should display initial countdown time', () => {
    const expiresAt = new Date('2026-01-01T12:05:00Z').toISOString(); // 5 minutes later
    fixture.componentRef.setInput('expiresAt', expiresAt);
    fixture.detectChanges();

    const spanElement = fixture.nativeElement.querySelector('span.tabular-nums');
    expect(spanElement.textContent).toBe('05:00');
  });

  it('should decrement time when clock advances and emit expired when time runs out', () => {
    const expiresAt = new Date('2026-01-01T12:02:00Z').toISOString(); // 2 minutes later
    fixture.componentRef.setInput('expiresAt', expiresAt);
    fixture.detectChanges();

    const expiredSpy = vi.fn();
    component.expired.subscribe(expiredSpy);

    const spanElement = fixture.nativeElement.querySelector('span.tabular-nums');
    expect(spanElement.textContent).toBe('02:00');

    // Advance 60 seconds (1 minute)
    fakeClock.advance(60000);
    vi.advanceTimersByTime(60000);
    fixture.detectChanges();

    expect(spanElement.textContent).toBe('01:00');
    expect(expiredSpy).not.toHaveBeenCalled();

    // Advance another 60 seconds (expires)
    fakeClock.advance(60000);
    vi.advanceTimersByTime(60000);
    fixture.detectChanges();

    expect(spanElement.textContent).toBe('00:00');
    expect(expiredSpy).toHaveBeenCalledTimes(1);
  });
});
