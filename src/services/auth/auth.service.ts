/* ============================================================
   AUTH SERVICE
   Handles all authentication API calls.
   Wired to Spring Boot backend: /api/v1/auth/*
   ============================================================ */

import type { LoginPayload, RegisterPayload, AuthResponse, ResetPasswordPayload } from '../../types/user.types';
import { api } from '../api/api.client';
import type { ApiError } from '../api/api.client';
import { setToken, setStoredUser, clearAuthStorage } from './token.service';

/**
 * Register a new user.
 * POST /api/v1/auth/register
 *
 * Maps to Spring Boot's RegisterRequest DTO:
 * { firstName, lastName, email, password, phoneNumber, role,
 *   restaurantName?, address?, vehicleType?, licensePlate? }
 *
 * Returns: { token, email, role }
 */
export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>('/auth/register', payload);

    // Persist token and user info on successful registration
    if (response.token) {
      setToken(response.token);
      setStoredUser({ 
        email: response.email, 
        role: response.role,
        userId: response.userId 
      });
    }

    return response;
  } catch (err) {
    const apiError = err as ApiError;
    throw new Error(
      apiError.message || 'Registration failed. Please try again.'
    );
  }
}

/**
 * Authenticate an existing user.
 * POST /api/v1/auth/login
 *
 * Maps to Spring Boot's AuthRequest DTO:
 * { email, password }
 *
 * Returns: { token, email, role }
 */
export async function login(payload: LoginPayload): Promise<AuthResponse> {
  try {
    const response = await api.post<AuthResponse>('/auth/login', payload);

    // Persist token and user info on successful login
    if (response.token) {
      setToken(response.token);
      setStoredUser({ 
        email: response.email, 
        role: response.role,
        userId: response.userId 
      });
    }

    return response;
  } catch (err) {
    const apiError = err as ApiError;

    // Provide user-friendly messages for common HTTP errors
    if (apiError.status === 401) {
      throw new Error('Invalid email or password. Please try again.');
    }
    if (apiError.status === 403) {
      throw new Error('Your account has been suspended. Please contact support.');
    }
    if (apiError.status === 404) {
      throw new Error('No account found with that email. Please register first.');
    }

    throw new Error(
      apiError.message || 'Login failed. Please try again.'
    );
  }
}

/**
 * Logout the current user.
 * Clears all stored auth data from localStorage.
 */
export function logout(): void {
  clearAuthStorage();
}

/**
 * Request a password reset link.
 * POST /api/v1/auth/forgot-password
 * 
 * @param email The email address to send the reset link to.
 */
export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  try {
    const response = await api.post<{ message: string }>('/auth/forgot-password', { email });
    return response;
  } catch (err) {
    const apiError = err as ApiError;
    throw new Error(apiError.message || 'Failed to process password reset request.');
  }
}

/**
 * Complete the password reset process.
 * POST /api/v1/auth/reset-password
 * 
 * @param payload The reset token and new password.
 */
export async function resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
  try {
    const response = await api.post<{ message: string }>('/auth/reset-password', payload);
    return response;
  } catch (err) {
    const apiError = err as ApiError;
    throw new Error(apiError.message || 'Failed to reset password.');
  }
}
