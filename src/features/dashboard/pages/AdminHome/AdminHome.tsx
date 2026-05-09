import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Store, ShoppingBag, Truck, AlertTriangle } from 'lucide-react';
import { getCurrentUser } from '../../../../services/user/user.service';
import { adminService } from '../../../../services/admin/admin.service';
import type { AdminStats } from '../../../../services/admin/admin.service';
import '../DashboardHome.css';
import './AdminHome.css';

export function AdminHome() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const displayName = user?.email?.split('@')[0] || 'Admin';

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalMerchants: 0,
    activeOrders: 0,
    activeDrivers: 0,
    reportedIssues: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dash-home animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <div className="spinner" style={{ border: '3px solid var(--color-neutral-200)', borderTopColor: 'var(--color-primary-500)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div className="dash-home animate-fade-in">
      <div className="dash-header-section">
        <h1 className="dash-welcome-title">Admin dashboard, {displayName}</h1>

      </div>

      {/* Stats Overview */}
      <section className="dash-section">
        <div className="admin-stats-grid">
          <div className="admin-stat-card" onClick={() => navigate('/dashboard/admin/users')}>
            <div className="stat-icon-wrapper users">
              <Users size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">Total Users</span>
              <span className="stat-value">{stats.totalUsers}</span>
            </div>
          </div>

          <div className="admin-stat-card" onClick={() => navigate('/dashboard/admin/merchants')}>
            <div className="stat-icon-wrapper merchants">
              <Store size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">Merchants</span>
              <span className="stat-value">{stats.totalMerchants}</span>
            </div>
          </div>

          <div className="admin-stat-card" onClick={() => navigate('/dashboard/admin/orders')}>
            <div className="stat-icon-wrapper orders">
              <ShoppingBag size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">Active Orders</span>
              <span className="stat-value">{stats.activeOrders}</span>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon-wrapper drivers">
              <Truck size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">Active Drivers</span>
              <span className="stat-value">{stats.activeDrivers}</span>
            </div>
          </div>


        </div>
      </section>

      {/* Quick Actions */}
      <section className="dash-section mt-8">
        <h2 className="dash-section-title">Quick Actions</h2>
        <div className="admin-actions-grid">
          <button className="admin-action-btn" onClick={() => navigate('/dashboard/admin/users')}>
            Manage Users
          </button>
          <button className="admin-action-btn" onClick={() => navigate('/dashboard/admin/merchants')}>
            Review Merchant Applications
          </button>
          <button className="admin-action-btn alert">
            Broadcast System Message
          </button>
        </div>
      </section>
    </div>
  );
}
