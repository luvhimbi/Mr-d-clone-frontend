import { useState, useEffect } from 'react';
import { Bell, BellOff, CheckCheck, Package, Truck, ChefHat, Info, Clock } from 'lucide-react';
import { notificationService } from '../../../../../services/notification/notification.service';
import type { NotificationItem } from '../../../../../services/notification/notification.service';
import './NotificationsPage.css';

function getNotificationIcon(title: string) {
  const t = title.toLowerCase();
  if (t.includes('order') && t.includes('received')) return <Package size={20} />;
  if (t.includes('driver') || t.includes('assigned')) return <Truck size={20} />;
  if (t.includes('preparing')) return <ChefHat size={20} />;
  if (t.includes('delivered')) return <CheckCheck size={20} />;
  if (t.includes('status')) return <Clock size={20} />;
  return <Info size={20} />;
}

function getIconColor(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('delivered')) return 'var(--color-success-500)';
  if (t.includes('driver') || t.includes('assigned')) return 'var(--color-primary-600)';
  if (t.includes('order') && t.includes('received')) return 'var(--color-info-500, #3b82f6)';
  if (t.includes('cancelled')) return 'var(--color-error-500)';
  return 'var(--color-warning-500)';
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const d = new Date(dateStr);
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' });
}

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getAll();
      setNotifications(data);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      window.dispatchEvent(new CustomEvent('notif-updated'));
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      window.dispatchEvent(new CustomEvent('notif-updated'));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  if (loading) {
    return (
      <div className="notif-page-loading">
        <Bell size={40} className="animate-pulse" />
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="notif-page animate-fade-in">
      <header className="notif-header">
        <div className="notif-header-left">
          <h1>Notifications</h1>
          {unreadCount > 0 && (
            <span className="notif-unread-badge">{unreadCount} new</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button className="notif-mark-all-btn" onClick={handleMarkAllAsRead}>
            <CheckCheck size={16} />
            Mark all as read
          </button>
        )}
      </header>

      {notifications.length === 0 ? (
        <div className="notif-empty">
          <div className="notif-empty-icon">
            <BellOff size={56} strokeWidth={1} />
          </div>
          <h2>No notifications yet</h2>
          <p>When you receive updates about your orders, they'll appear here.</p>
        </div>
      ) : (
        <div className="notif-list">
          {notifications.map(n => (
            <div
              key={n.id}
              className={`notif-item ${!n.read ? 'notif-item--unread' : ''}`}
              onClick={() => !n.read && handleMarkAsRead(n.id)}
            >
              <div
                className="notif-icon-wrapper"
                style={{ background: `${getIconColor(n.title)}14`, color: getIconColor(n.title) }}
              >
                {getNotificationIcon(n.title)}
              </div>
              <div className="notif-content">
                <div className="notif-title-row">
                  <span className="notif-title">{n.title}</span>
                  {!n.read && <span className="notif-dot" />}
                </div>
                <p className="notif-message">{n.message}</p>
                <span className="notif-time">{timeAgo(n.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
