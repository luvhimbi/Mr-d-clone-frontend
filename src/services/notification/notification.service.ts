import { api } from '../api/api.client';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  /**
   * Get all notifications for current user
   */
  getAll: async (): Promise<NotificationItem[]> => {
    return api.get<NotificationItem[]>('/notifications');
  },

  /**
   * Get unread notifications
   */
  getUnread: async (): Promise<NotificationItem[]> => {
    return api.get<NotificationItem[]>('/notifications/unread');
  },

  /**
   * Mark a single notification as read
   */
  markAsRead: async (id: string): Promise<NotificationItem> => {
    return api.patch<NotificationItem>(`/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<void> => {
    return api.patch<void>('/notifications/read-all');
  },
};
