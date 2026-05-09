import { api } from '../api/api.client';

export interface AdminStats {
  totalUsers: number;
  totalMerchants: number;
  activeOrders: number;
  activeDrivers: number;
  reportedIssues: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  last: boolean;
  first: boolean;
}

export const adminService = {
  /** Gets dashboard stats from the backend */
  getDashboardStats: async (): Promise<AdminStats> => {
    return await api.get<AdminStats>('/admin/stats');
  },
  /** Get all platform users paginated */
  getAllUsers: async (page = 0, size = 10): Promise<PageResponse<any>> => {
    return await api.get<PageResponse<any>>(`/admin/users?page=${page}&size=${size}`);
  },
  /** Get all platform merchants paginated */
  getAllMerchants: async (page = 0, size = 10): Promise<PageResponse<any>> => {
    return await api.get<PageResponse<any>>(`/admin/merchants?page=${page}&size=${size}`);
  },
  /** Get all platform orders paginated */
  getAllOrders: async (page = 0, size = 10): Promise<PageResponse<any>> => {
    return await api.get<PageResponse<any>>(`/admin/orders?page=${page}&size=${size}`);
  },
  /** Get order details */
  getOrderDetails: async (orderId: string): Promise<any> => {
    return await api.get<any>(`/orders/${orderId}`);
  },

  /** Get platform operating hours */
  getOperatingHours: async (): Promise<{ openHour: number; closeHour: number }> => {
    return await api.get<{ openHour: number; closeHour: number }>('/admin/settings/operating-hours');
  },
  /** Update platform operating hours */
  updateOperatingHours: async (openHour: number, closeHour: number): Promise<any> => {
    return await api.put<any>('/admin/settings/operating-hours', { openHour, closeHour });
  },

  /** Get all system alerts */
  getAlerts: async (): Promise<any[]> => {
    return await api.get<any[]>('/admin/alerts');
  },
  /** Create a system alert */
  createAlert: async (message: string, targetRole: string): Promise<any> => {
    return await api.post<any>('/admin/alerts', { message, targetRole });
  },
  /** Deactivate a system alert */
  deactivateAlert: async (alertId: string): Promise<any> => {
    return await api.patch<any>(`/admin/alerts/${alertId}/deactivate`, {});
  },
  /** Delete a system alert */
  deleteAlert: async (alertId: string): Promise<any> => {
    return await api.delete<any>(`/admin/alerts/${alertId}`);
  }
};
