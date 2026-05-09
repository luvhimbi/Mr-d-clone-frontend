import { api } from '../api/api.client';

export interface Address {
  id: string;
  streetAddress: string;
  suburb: string;
  city: string;
  postalCode: string;
  buildingName?: string;
  unitNumber?: string;
  deliveryInstructions?: string;
  latitude: number;
  longitude: number;
  default: boolean;
}

export interface AddressRequest {
  streetAddress: string;
  suburb: string;
  city: string;
  postalCode: string;
  buildingName?: string;
  unitNumber?: string;
  deliveryInstructions?: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
}

export const addressService = {
  addAddress: async (request: AddressRequest): Promise<Address> => {
    return api.post<Address>('/addresses', request);
  },

  getMyAddresses: async (): Promise<Address[]> => {
    return api.get<Address[]>('/addresses');
  },

  deleteAddress: async (id: string): Promise<void> => {
    return api.delete(`/addresses/${id}`);
  },

  setDefaultAddress: async (id: string): Promise<Address> => {
    return api.patch<Address>(`/addresses/${id}/default`, {});
  }
};
