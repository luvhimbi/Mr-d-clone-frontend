/* ============================================================
   USER & AUTH TYPE DEFINITIONS
   Matches backend entity structures
   ============================================================ */

export const UserRole = {
  CUSTOMER: 'CUSTOMER',
  MERCHANT: 'MERCHANT',
  DRIVER: 'DRIVER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

/** Base user entity — maps to `users` table */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Driver entity — extends User, maps to `drivers` table */
export interface Driver extends User {
  vehicleType: string;
  licensePlate: string;
  isAvailable: boolean;
  currentLatitude: number | null;
  currentLongitude: number | null;
}

/** Merchant entity — extends User, maps to `merchants` table */
export interface Merchant extends User {
  restaurantName: string;
  address: string | null;
  description: string | null;
  rating: number;
  isOpen: boolean;
  openingTime: string | null;
  closingTime: string | null;
}

/* ── Registration DTOs ── */

export interface BaseRegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

export interface CustomerRegisterPayload extends BaseRegisterPayload {
  role: typeof UserRole.CUSTOMER;
}

export interface MerchantRegisterPayload extends BaseRegisterPayload {
  role: typeof UserRole.MERCHANT;
  restaurantName: string;
  address?: string;
  description?: string;
}

export interface DriverRegisterPayload extends BaseRegisterPayload {
  role: typeof UserRole.DRIVER;
  vehicleType: string;
  licensePlate: string;
}

export interface AdminRegisterPayload extends BaseRegisterPayload {
  role: typeof UserRole.ADMIN;
}

export type RegisterPayload =
  | CustomerRegisterPayload
  | MerchantRegisterPayload
  | DriverRegisterPayload
  | AdminRegisterPayload;

/* ── Login ── */

export interface LoginPayload {
  email: string;
  password: string;
}

/** Matches backend AuthResponse DTO: { token, email, role } */
export interface AuthResponse {
  token: string;
  email: string;
  role: string;
  userId: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  // Merchant specific
  restaurantName?: string;
  description?: string;
  address?: string;
  openingTime?: string | null;
  closingTime?: string | null;
}

/* ── Vehicle Type Options ── */

export const VEHICLE_TYPES = [
  { value: 'CAR', label: 'Car' },
  { value: 'MOTORCYCLE', label: 'Motorcycle' },
  { value: 'BICYCLE', label: 'Bicycle' },
  { value: 'SCOOTER', label: 'Scooter' },
  { value: 'VAN', label: 'Van' },
] as const;
