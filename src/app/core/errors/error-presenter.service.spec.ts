import { TestBed } from '@angular/core/testing';
import { ErrorPresenter } from './error-presenter.service';
import { ApiError, NetworkError } from '../api/models/api-error';

describe('ErrorPresenter', () => {
  let service: ErrorPresenter;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ErrorPresenter);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should present NetworkError correctly', () => {
    const error = new NetworkError();
    const presented = service.present(error);
    expect(presented.title).toBe('Network Error');
    expect(presented.code).toBe('NETWORK_ERROR');
  });

  it('should present SLOT_UNAVAILABLE ApiError correctly', () => {
    const error = new ApiError({
      status: 409,
      title: 'Conflict',
      code: 'SLOT_UNAVAILABLE',
      detail: 'Slot is taken',
    });
    const presented = service.present(error);
    expect(presented.title).toBe('Slot Unavailable');
    expect(presented.code).toBe('SLOT_UNAVAILABLE');
  });

  it('should present generic error fallback correctly', () => {
    const error = new Error('Random error');
    const presented = service.present(error);
    expect(presented.title).toBe('Unexpected Error');
    expect(presented.message).toBe('Random error');
  });
});
