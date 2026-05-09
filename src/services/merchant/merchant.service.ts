import { api } from '../api/api.client';
import type { Merchant } from '../../types/user.types';

export const merchantService = {
  /**
   * Get all registered merchants
   */
  getAllMerchants: async (): Promise<Merchant[]> => {
    return api.get<Merchant[]>('/merchants');
  },

  /**
   * Get a specific merchant by ID
   */
  getMerchantById: async (id: string): Promise<Merchant> => {
    return api.get<Merchant>(`/merchants/${id}`);
  }
};
