import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SlotGridComponent } from './slot-grid.component';
import { TimeSlot } from '../../domain/booking.model';
import { describe, it, expect, beforeEach } from 'vitest';

describe('SlotGridComponent', () => {
  let fixture: ComponentFixture<SlotGridComponent>;
  let component: SlotGridComponent;

  const mockSlots: TimeSlot[] = [
    {
      startsAt: '2026-06-01T10:00:00Z',
      endsAt: '2026-06-01T11:00:00Z',
      available: true,
      label: '10:00 - 11:00',
    },
    {
      startsAt: '2026-06-01T11:00:00Z',
      endsAt: '2026-06-01T12:00:00Z',
      available: false,
      label: '11:00 - 12:00',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlotGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SlotGridComponent);
    component = fixture.componentInstance;
  });

  it('should render slots, disable unavailable ones, and emit available slot click', () => {
    fixture.componentRef.setInput('slots', mockSlots);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button');
    expect(buttons.length).toBe(2);
    expect(buttons[0].disabled).toBe(false);
    expect(buttons[1].disabled).toBe(true);

    let emittedSlot: TimeSlot | null = null;
    component.slotSelected.subscribe((slot) => {
      emittedSlot = slot;
    });

    // Click available slot
    buttons[0].click();
    expect(emittedSlot).toEqual(mockSlots[0]);

    // Click unavailable slot should not emit
    emittedSlot = null;
    buttons[1].click();
    expect(emittedSlot).toBeNull();
  });

  it('should navigate focus to the next slot on ArrowRight keydown', () => {
    const multipleSlots: TimeSlot[] = [
      {
        startsAt: '2026-06-01T10:00:00Z',
        endsAt: '2026-06-01T11:00:00Z',
        available: true,
        label: '10:00 - 11:00',
      },
      {
        startsAt: '2026-06-01T11:00:00Z',
        endsAt: '2026-06-01T12:00:00Z',
        available: true,
        label: '11:00 - 12:00',
      },
    ];
    fixture.componentRef.setInput('slots', multipleSlots);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[0].focus();
    expect(document.activeElement).toBe(buttons[0]);

    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true });
    buttons[0].dispatchEvent(event);
    fixture.detectChanges();

    expect(document.activeElement).toBe(buttons[1]);
  });
});
