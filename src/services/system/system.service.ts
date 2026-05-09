import { api } from '../api/api.client';

export interface SystemAlertData {
  id: string;
  message: string;
  targetRole: string;
  active: boolean;
  createdAt: string;
}

export interface PlatformStatus {
  isOpen: boolean;
  openHour: number;
  closeHour: number;
}

export const systemService = {
  getMyAlerts: async (): Promise<SystemAlertData[]> => {
    return await api.get<SystemAlertData[]>('/system/alerts/me');
  },
  getPlatformStatus: async (): Promise<PlatformStatus> => {
    return await api.get<PlatformStatus>('/system/status');
  }
};
