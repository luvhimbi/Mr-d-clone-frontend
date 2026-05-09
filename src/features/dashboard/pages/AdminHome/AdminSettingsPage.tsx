import { useState, useEffect, useCallback } from 'react';
import { Clock, Send, Trash2, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { adminService } from '../../../../services/admin/admin.service';
import '../DashboardHome.css';
import './AdminTable.css';
import './AdminSettings.css';

const TARGET_OPTIONS = [
  { value: 'ALL', label: 'All Users' },
  { value: 'CUSTOMER', label: 'Customers Only' },
  { value: 'MERCHANT', label: 'Merchants Only' },
  { value: 'DRIVER', label: 'Drivers Only' },
];

export function AdminSettingsPage() {
  const [openHour, setOpenHour] = useState(6);
  const [closeHour, setCloseHour] = useState(22);
  const [hoursLoading, setHoursLoading] = useState(true);
  const [hoursSaving, setHoursSaving] = useState(false);
  const [hoursMsg, setHoursMsg] = useState('');

  const [alerts, setAlerts] = useState<any[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [newTarget, setNewTarget] = useState('ALL');
  const [sending, setSending] = useState(false);

  const loadOperatingHours = useCallback(async () => {
    try {
      setHoursLoading(true);
      const data = await adminService.getOperatingHours();
      setOpenHour(data.openHour);
      setCloseHour(data.closeHour);
    } catch {
      /* fallback to defaults */
    } finally {
      setHoursLoading(false);
    }
  }, []);

  const loadAlerts = useCallback(async () => {
    try {
      setAlertsLoading(true);
      const data = await adminService.getAlerts();
      setAlerts(data);
    } catch {
      /* empty */
    } finally {
      setAlertsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOperatingHours();
    loadAlerts();
  }, [loadOperatingHours, loadAlerts]);

  const saveOperatingHours = async () => {
    try {
      setHoursSaving(true);
      await adminService.updateOperatingHours(openHour, closeHour);
      setHoursMsg('Operating hours updated successfully.');
      setTimeout(() => setHoursMsg(''), 3000);
    } catch {
      setHoursMsg('Failed to update operating hours.');
    } finally {
      setHoursSaving(false);
    }
  };

  const sendAlert = async () => {
    if (!newMessage.trim()) return;
    try {
      setSending(true);
      await adminService.createAlert(newMessage, newTarget);
      setNewMessage('');
      await loadAlerts();
    } catch {
      /* error */
    } finally {
      setSending(false);
    }
  };

  const handleDeactivate = async (id: string) => {
    await adminService.deactivateAlert(id);
    await loadAlerts();
  };

  const handleDelete = async (id: string) => {
    await adminService.deleteAlert(id);
    await loadAlerts();
  };

  const hourOptions = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="dash-home animate-fade-in">
      <div className="dash-header-section">
        <h1 className="dash-welcome-title">Platform Settings</h1>
        <p className="dash-subtitle">Configure system-wide operating hours and broadcast alerts.</p>
      </div>

      {/* Operating Hours */}
      <div className="settings-card">
        <div className="settings-card-header">
          <Clock size={20} />
          <h2>Operating Hours</h2>
        </div>
        <p className="settings-card-desc">
          Set when the platform accepts orders. Users cannot place orders outside these hours.
        </p>

        {hoursLoading ? (
          <div className="spinner" style={{ margin: '2rem auto' }}></div>
        ) : (
          <div className="operating-hours-form">
            <div className="time-select-group">
              <label>Opens At</label>
              <select value={openHour} onChange={e => setOpenHour(Number(e.target.value))}>
                {hourOptions.map(h => (
                  <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
                ))}
              </select>
            </div>
            <div className="time-select-group">
              <label>Closes At</label>
              <select value={closeHour} onChange={e => setCloseHour(Number(e.target.value))}>
                {hourOptions.map(h => (
                  <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
                ))}
              </select>
            </div>
            <button className="btn-save" onClick={saveOperatingHours} disabled={hoursSaving}>
              {hoursSaving ? 'Saving...' : 'Save Hours'}
            </button>
          </div>
        )}
        {hoursMsg && <p className="settings-feedback">{hoursMsg}</p>}
      </div>

      {/* Broadcast Alerts */}
      <div className="settings-card">
        <div className="settings-card-header">
          <AlertTriangle size={20} />
          <h2>System Alerts</h2>
        </div>
        <p className="settings-card-desc">
          Broadcast important messages targeted to specific user groups.
        </p>

        <div className="alert-compose">
          <textarea 
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            placeholder="Type your alert message here..."
            className="alert-textarea"
            rows={3}
          />
          <div className="alert-compose-controls">
            <select value={newTarget} onChange={e => setNewTarget(e.target.value)} className="alert-target-select">
              {TARGET_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <button className="btn-send" onClick={sendAlert} disabled={sending || !newMessage.trim()}>
              <Send size={16} />
              {sending ? 'Sending...' : 'Broadcast Alert'}
            </button>
          </div>
        </div>

        {alertsLoading ? (
          <div className="spinner" style={{ margin: '2rem auto' }}></div>
        ) : (
          <div className="alerts-list">
            {alerts.length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--color-neutral-400)', padding: '2rem' }}>
                No system alerts have been broadcast yet.
              </p>
            )}
            {alerts.map(alert => (
              <div key={alert.id} className={`alert-item ${alert.active ? '' : 'alert-inactive'}`}>
                <div className="alert-item-content">
                  <div className="alert-item-meta">
                    <span className={`role-badge role-${alert.targetRole?.toLowerCase()}`}>
                      {alert.targetRole === 'ALL' ? 'All Users' : alert.targetRole}
                    </span>
                    <span className={`status-badge ${alert.active ? 'success' : 'error'}`}>
                      {alert.active ? 'Active' : 'Inactive'}
                    </span>
                    <span className="td-secondary-text">
                      {new Date(alert.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                  <p className="alert-item-message">{alert.message}</p>
                </div>
                <div className="alert-item-actions">
                  {alert.active && (
                    <button className="icon-btn-subtle" title="Deactivate" onClick={() => handleDeactivate(alert.id)}>
                      <EyeOff size={16} />
                    </button>
                  )}
                  <button className="icon-btn-subtle" title="Delete" onClick={() => handleDelete(alert.id)} style={{ color: 'var(--color-error-500)' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
