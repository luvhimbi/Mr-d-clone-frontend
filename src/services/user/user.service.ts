/* ============================================================
   USER SERVICE
   Fetches user profile data from the backend.
   ============================================================ */

import { api } from '../api/api.client';
import type { User, UpdateProfilePayload } from '../../types/user.types';
import { getStoredUser } from '../auth/token.service';

/** Stored user shape from login */
export interface StoredUser {
  userId: string;
  email: string;
  role: string;
}

/** Get the current user from localStorage */
export function getCurrentUser(): StoredUser | null {
  return getStoredUser<StoredUser>();
}

/** Fetch full user profile by ID from backend */
export async function getUserById(id: string): Promise<User> {
  return api.get<User>(`/users/${id}`);
}

/** Update user profile */
export async function updateProfile(id: string, payload: Partial<UpdateProfilePayload>): Promise<User> {
  return api.put<User>(`/users/${id}/profile`, payload);
}
