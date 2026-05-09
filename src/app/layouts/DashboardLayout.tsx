import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { Logo } from '../../components/ui/Logo';
import { logout } from '../../services/auth/auth.service';
import { getCurrentUser } from '../../services/user/user.service';
import { cartService } from '../../services/cart/cart.service';
import { notificationService } from '../../services/notification/notification.service';
import { useTheme } from '../providers/ThemeProvider';
import {
  LayoutDashboard,
  User,
  ShoppingBag,
  ShoppingCart,
  Bell,
  LogOut,
  Truck,
  Store,
  BarChart3,
  UtensilsCrossed,
  Sun,
  Moon,
  Monitor,
  Settings,
} from 'lucide-react';
import './DashboardLayout.css';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const roleNavItems: Record<string, NavItem[]> = {
  customer: [
    { to: '/dashboard/customer', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/dashboard/customer/cart', icon: <ShoppingCart size={20} />, label: 'Cart' },
    { to: '/dashboard/customer/orders', icon: <ShoppingBag size={20} />, label: 'Orders' },
    { to: '/dashboard/customer/notifications', icon: <Bell size={20} />, label: 'Notifications' },
    { to: '/dashboard/customer/profile', icon: <User size={20} />, label: 'Profile' },
  ],
  driver: [
    { to: '/dashboard/driver', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/dashboard/driver/deliveries', icon: <Truck size={20} />, label: 'Deliveries' },
    { to: '/dashboard/driver/earnings', icon: <BarChart3 size={20} />, label: 'Earnings' },
    { to: '/dashboard/driver/profile', icon: <User size={20} />, label: 'Profile' },
  ],
  merchant: [
    { to: '/dashboard/merchant', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/dashboard/merchant/menu', icon: <UtensilsCrossed size={20} />, label: 'Menu' },
    { to: '/dashboard/merchant/orders', icon: <ShoppingBag size={20} />, label: 'Orders' },
    { to: '/dashboard/merchant/notifications', icon: <Bell size={20} />, label: 'Notifications' },
    { to: '/dashboard/merchant/profile', icon: <Store size={20} />, label: 'Profile' },
  ],
  admin: [
    { to: '/dashboard/admin', icon: <LayoutDashboard size={20} />, label: 'Home' },
    { to: '/dashboard/admin/users', icon: <User size={20} />, label: 'Users' },
    { to: '/dashboard/admin/merchants', icon: <Store size={20} />, label: 'Merchants' },
    { to: '/dashboard/admin/orders', icon: <ShoppingBag size={20} />, label: 'Orders' },
    { to: '/dashboard/admin/settings', icon: <Settings size={20} />, label: 'Settings' },
    { to: '/dashboard/admin/profile', icon: <User size={20} />, label: 'Profile' },
  ],
};

export function DashboardLayout() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const role = (user?.role || 'customer').toLowerCase();
  const { theme, resolvedTheme, setTheme } = useTheme();

  const [cartItemCount, setCartItemCount] = useState(0);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const fetchCartCount = useCallback(async () => {
    if (role === 'customer') {
      try {
        const cart = await cartService.getCart();
        const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        setCartItemCount(count);
      } catch (err) {
        setCartItemCount(0);
      }
    }
  }, [role]);

  const fetchNotifCount = useCallback(async () => {
    try {
      const data = await notificationService.getUnread();
      setUnreadNotifCount(data.length);
    } catch (err) {
      setUnreadNotifCount(0);
    }
  }, []);

  useEffect(() => {
    fetchCartCount();
    fetchNotifCount();

    // Listen for cart and notification updates
    window.addEventListener('cart-updated', fetchCartCount);
    window.addEventListener('notif-updated', fetchNotifCount);
    
    // Poll for notifications every 30 seconds
    const interval = setInterval(fetchNotifCount, 30000);

    return () => {
      window.removeEventListener('cart-updated', fetchCartCount);
      window.removeEventListener('notif-updated', fetchNotifCount);
      clearInterval(interval);
    };
  }, [fetchCartCount, fetchNotifCount]);

  const navItems = roleNavItems[role] || roleNavItems.customer;

  const renderNavIcon = (item: NavItem) => {
    if (item.label === 'Cart' && cartItemCount > 0) {
      return (
        <div style={{ position: 'relative', display: 'flex' }}>
          {item.icon}
          <span className="nav-badge">
            {cartItemCount > 9 ? '9+' : cartItemCount}
          </span>
        </div>
      );
    }

    if (item.label === 'Notifications' && unreadNotifCount > 0) {
      return (
        <div style={{ position: 'relative', display: 'flex' }}>
          {item.icon}
          <span className="nav-badge nav-badge--notification">
            {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
          </span>
        </div>
      );
    }
    return item.icon;
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'Sign Out?',
      text: 'Are you sure you want to sign out of your account?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0EA5E9',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, sign out',
      cancelButtonText: 'Cancel',
      background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
      color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717',
      customClass: {
        popup: 'swal-custom-popup',
        confirmButton: 'swal-confirm-btn',
        cancelButton: 'swal-cancel-btn',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        navigate('/');
      }
    });
  };

  return (
    <div className="dashboard-shell">
      {/* ── Desktop Sidebar ── */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-top">
          <div className="sidebar-brand" onClick={() => navigate(`/dashboard/${role}`)}>
            <Logo variant={resolvedTheme === 'dark' ? 'light' : 'dark'} size="sm" />
          </div>
          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === `/dashboard/${role}`}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link--active' : ''}`
                }
              >
                {renderNavIcon(item)}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          {/* Theme Selector Pill */}
          <div className="theme-selector-wrapper">
            <button 
              className={`theme-btn ${theme === 'light' ? 'theme-btn--active' : ''}`}
              onClick={() => setTheme('light')}
              title="Light Mode"
            >
              <Sun size={18} />
            </button>
            <button 
              className={`theme-btn ${theme === 'system' ? 'theme-btn--active' : ''}`}
              onClick={() => setTheme('system')}
              title="System Mode"
            >
              <Monitor size={18} />
            </button>
            <button 
              className={`theme-btn ${theme === 'dark' ? 'theme-btn--active' : ''}`}
              onClick={() => setTheme('dark')}
              title="Dark Mode"
            >
              <Moon size={18} />
            </button>
          </div>

          <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="dashboard-main">
        <Outlet />
      </main>

      {/* ── Mobile Bottom Nav ── */}
      <nav className="dashboard-bottomnav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === `/dashboard/${role}`}
            className={({ isActive }) =>
              `bottomnav-link ${isActive ? 'bottomnav-link--active' : ''}`
            }
          >
            {renderNavIcon(item)}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default DashboardLayout;
