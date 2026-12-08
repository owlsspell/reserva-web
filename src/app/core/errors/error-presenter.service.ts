import { Injectable } from '@angular/core';
import { ApiError, NetworkError } from '../api/models/api-error';

export interface PresentedError {
  title: string;
  message: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
  action?: {
    label: string;
    action?: () => void;
  };
}

@Injectable({
  providedIn: 'root',
})
export class ErrorPresenter {
  present(error: unknown): PresentedError {
    if (error instanceof NetworkError) {
      return {
        title: 'Network Error',
        message: 'Please check your internet connection and try again.',
        code: 'NETWORK_ERROR',
      };
    }

    if (error instanceof ApiError) {
      switch (error.code) {
        case 'SLOT_UNAVAILABLE':
          return {
            title: 'Slot Unavailable',
            message:
              'The selected time slot was just booked by someone else. Please choose another slot.',
            code: error.code,
          };
        case 'HOLD_LIMIT_REACHED':
          return {
            title: 'Hold Limit Reached',
            message:
              'You have reached the maximum number of active holds. Please complete or release existing holds.',
            code: error.code,
          };
        case 'UNAUTHORIZED':
          return {
            title: 'Session Expired',
            message: 'Your session has expired. Please log in again to continue.',
            code: error.code,
            action: {
              label: 'Log In',
            },
          };
        case 'VALIDATION_ERROR':
          return {
            title: 'Validation Error',
            message: error.detail || 'Please check the form fields and correct any errors.',
            code: error.code,
            fieldErrors: error.errors,
          };
        default:
          return {
            title: error.title || 'An Error Occurred',
            message:
              error.detail || error.message || 'Something went wrong. Please try again later.',
            code: error.code,
            fieldErrors: error.errors,
          };
      }
    }

    if (error instanceof Error) {
      return {
        title: 'Unexpected Error',
        message: error.message || 'An unexpected error occurred.',
      };
    }

    return {
      title: 'Unknown Error',
      message: 'An unknown error occurred. Please try again.',
    };
  }
}
