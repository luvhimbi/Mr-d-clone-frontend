import { api } from '../api/api.client';

export interface DriverProfile {
  id: string;
  email: string;
  vehicleType: string;
  licensePlate: string;
  available: boolean;
  currentLatitude?: number;
  currentLongitude?: number;
}

export interface DriverEarnings {
  totalEarnings: number;
  totalDeliveries: number;
}

export const driverService = {
  getProfile: () => api.get<DriverProfile>('/drivers/me'),
  
  getEarnings: () => api.get<DriverEarnings>('/drivers/earnings'),
  
  updateAvailability: (driverId: string, isAvailable: boolean) => 
    api.patch<DriverProfile>(`/drivers/${driverId}/availability?isAvailable=${isAvailable}`),
    
  updateLocation: (driverId: string, lat: number, lng: number) =>
    api.patch<DriverProfile>(`/drivers/${driverId}/location?lat=${lat}&lng=${lng}`),
};
