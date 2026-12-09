import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { BookingFacade } from './booking.facade';
import { API_BASE_URL } from '../../../core/api/api-base-url.token';
import { problemDetailsInterceptor } from '../../../core/api/interceptors/problem-details.interceptor';

describe('BookingFacade', () => {
  let facade: BookingFacade;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BookingFacade,
        provideHttpClient(withInterceptors([problemDetailsInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
      ],
    });

    facade = TestBed.inject(BookingFacade);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('should successfully hold a slot and send Idempotency-Key header', () => {
    const mockBooking = {
      id: 'booking-1',
      resourceId: 'res-1',
      startsAt: '2026-12-10T10:00:00.000Z',
      endsAt: '2026-12-10T11:00:00.000Z',
      status: 'held' as const,
      holdExpiresAt: '2026-12-10T10:15:00.000Z',
    };

    const keyBefore = facade.idempotencyKey();

    facade.holdSlot('res-1', '2026-12-10T10:00:00.000Z', '2026-12-10T11:00:00.000Z');
    expect(facade.loading()).toBe(true);

    const req = httpMock.expectOne('http://localhost:3000/api/bookings');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Idempotency-Key')).toBe(true);
    expect(req.request.headers.get('Idempotency-Key')).toBe(keyBefore);
    expect(req.request.body).toEqual({
      resourceId: 'res-1',
      startsAt: '2026-12-10T10:00:00.000Z',
      endsAt: '2026-12-10T11:00:00.000Z',
    });

    req.flush(mockBooking);

    expect(facade.loading()).toBe(false);
    expect(facade.currentBooking()).toEqual(mockBooking);
    expect(facade.error()).toBeNull();
  });

  it('should handle SLOT_UNAVAILABLE 409 conflict error', () => {
    let slotUnavailableCalled = false;

    facade.holdSlot('res-1', '2026-12-10T10:00:00.000Z', '2026-12-10T11:00:00.000Z', () => {
      slotUnavailableCalled = true;
    });

    const req = httpMock.expectOne('http://localhost:3000/api/bookings');
    req.flush(
      {
        status: 409,
        code: 'SLOT_UNAVAILABLE',
        title: 'Conflict',
        detail: 'Slot is unavailable',
      },
      { status: 409, statusText: 'Conflict' },
    );

    expect(facade.loading()).toBe(false);
    expect(facade.currentBooking()).toBeNull();
    expect(facade.error()?.message).toContain('booked by someone else');
    expect(slotUnavailableCalled).toBe(true);
  });
});
