import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DayPickerComponent } from './day-picker.component';
import { describe, it, expect, beforeEach } from 'vitest';

describe('DayPickerComponent', () => {
  let fixture: ComponentFixture<DayPickerComponent>;
  let component: DayPickerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DayPickerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DayPickerComponent);
    component = fixture.componentInstance;
  });

  it('should render days and emit selected day', () => {
    fixture.componentRef.setInput('days', ['2026-06-01', '2026-06-02', '2026-06-03']);
    fixture.componentRef.setInput('selectedDay', '2026-06-02');
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('button');
    expect(buttons.length).toBe(3);
    expect(buttons[1].getAttribute('aria-selected')).toBe('true');

    let emittedDay = '';
    component.daySelected.subscribe((day) => {
      emittedDay = day;
    });

    buttons[2].click();
    expect(emittedDay).toBe('2026-06-03');
  });
});
