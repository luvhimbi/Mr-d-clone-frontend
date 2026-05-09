import { useState, useEffect } from 'react';
import {
  Truck,
  MapPin,
  Clock,
  Package,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
} from 'lucide-react';
import { getCurrentUser } from '../../../../services/user/user.service';
import { orderService } from '../../../../services/order/order.service';
import { driverService } from '../../../../services/driver/driver.service';
import type { OrderResponse } from '../../../../services/order/order.service';
import Swal from 'sweetalert2';
import './DriverHome.css';

export function DriverHome() {
  const user = getCurrentUser();
  const [isOnline, setIsOnline] = useState(false);
  const [availableOrders, setAvailableOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  // 1. Initial Load: Fetch Profile & Availability
  useEffect(() => {
    const init = async () => {
      try {
        const profile: any = await driverService.getProfile();
        // Check both 'available' and 'isAvailable' as JSON mapping can vary
        const status = profile.available !== undefined ? profile.available : profile.isAvailable;
        setIsOnline(!!status);
      } catch (err) {
        console.error('Failed to load driver profile:', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // 2. Fetch Available Orders
  const fetchAvailable = async () => {
    if (!isOnline) {
      setAvailableOrders([]);
      return;
    }
    try {
      const orders = await orderService.getAvailableOrders();
      setAvailableOrders(Array.isArray(orders) ? orders : []);
    } catch (err) {
      console.error('Failed to fetch available orders:', err);
    }
  };

  // 3. Polling when online
  useEffect(() => {
    if (isOnline) {
      fetchAvailable();
      const interval = setInterval(fetchAvailable, 10000); // 10s polling
      return () => clearInterval(interval);
    } else {
      setAvailableOrders([]);
    }
  }, [isOnline]);

  // 4. Handle Status Toggle
  const handleToggleStatus = async () => {
    if (!user?.userId) return;
    try {
      setToggling(true);
      const newStatus = !isOnline;
      await driverService.updateAvailability(user.userId, newStatus);
      setIsOnline(newStatus);
      
      Swal.fire({
        title: newStatus ? 'You are online!' : 'Session ended',
        text: newStatus ? 'Ready to accept order requests.' : 'You will no longer receive new requests.',
        icon: 'success',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000
      });
    } catch (err: any) {
      Swal.fire('Status Error', err.message || 'Failed to update availability', 'error');
    } finally {
      setToggling(false);
    }
  };

  const handleDecline = async (orderId: string) => {
    try {
      await orderService.declineOrder(orderId);
      // Remove from local state immediately for snappy feel
      setAvailableOrders(prev => prev.filter(o => o.id !== orderId));
      Swal.fire({
        title: 'Order Skipped',
        text: 'This order will no longer show up for you.',
        icon: 'info',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000
      });
    } catch (err: any) {
      console.error('Failed to decline order:', err);
    }
  };

  const handleAccept = async (orderId: string) => {
    const result = await Swal.fire({
      title: 'Accept Order?',
      text: 'Are you ready to handle this delivery?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Accept Now',
      confirmButtonColor: 'var(--color-primary-600)',
    });

    if (result.isConfirmed) {
      try {
        await orderService.acceptOrder(orderId);
        Swal.fire({
          title: 'Order Accepted!',
          text: 'The items are currently being prepared.',
          icon: 'success',
          timer: 2000
        });
        fetchAvailable();
      } catch (err: any) {
        Swal.fire('Error', err.message || 'Failed to accept order', 'error');
      }
    }
  };

  if (loading) {
    return (
      <div className="dash-loading">
        <Clock className="animate-spin" size={32} />
        <p>Initializing dashboard...</p>
      </div>
    );
  }

  return (
    <div className="driver-home-container animate-fade-in">
      {/* Welcome */}
      <header className="driver-welcome-section">
        <h1>Hey{user?.email ? `, ${user.email.split('@')[0]}` : ''}</h1>
        <p>Manage your delivery session and active requests here.</p>
      </header>

      {/* Online/Offline Banner */}
      <div className={`driver-status-banner ${isOnline ? 'status-banner--online' : 'status-banner--offline'}`}>
        <div className="status-content">
          <div className="status-indicator" />
          <div className="status-text-stack">
            <h3 className="status-title">{isOnline ? 'Active Session' : 'Currently Offline'}</h3>
            <p className="status-subtitle">
              {isOnline ? 'You are visible and receiving nearby requests' : 'Your availability is hidden. Go online to earn.'}
            </p>
          </div>
        </div>
        <button 
          className="status-toggle-btn" 
          onClick={handleToggleStatus}
          disabled={toggling}
        >
          {toggling ? <Clock className="animate-spin" size={20} /> : (isOnline ? <ToggleRight size={24} /> : <ToggleLeft size={24} />)}
          {isOnline ? 'Go Offline' : 'Go Online'}
        </button>
      </div>

      {/* Main Delivery Feed */}
      <section className="available-orders-section">
        <header className="section-head">
          <div className="section-title-stack">
            <h2>Available Orders</h2>
            {isOnline && availableOrders.length > 0 && <span className="order-count">{availableOrders.length} Opportunities found</span>}
          </div>
        </header>

        {!isOnline ? (
          <div className="empty-modern">
            <div className="empty-icon-box">
              <AlertCircle size={40} />
            </div>
            <div className="empty-text">
              <h3>Start your day</h3>
              <p>Flip the switch above to start receiving order requests in your current area.</p>
            </div>
          </div>
        ) : availableOrders.length === 0 ? (
          <div className="empty-modern">
            <div className="empty-icon-box">
              <Truck size={40} />
            </div>
            <div className="empty-text">
              <h3>Searching for orders...</h3>
              <p>We'll notify you as soon as a new delivery request matches your location.</p>
            </div>
          </div>
        ) : (
          <div className="orders-list">
            {(availableOrders || []).map(order => (
              <div key={order.id} className="pro-order-card">
                <div className="card-top">
                  <div className="merchant-mini-info">
                    <div className="merchant-logo-blob">
                      {(order.merchantName || '?').charAt(0)}
                    </div>
                    <div className="merchant-name-stack">
                      <h4>{order.merchantName || 'Unknown Merchant'}</h4>
                      <span className="order-timestamp">{(order.items || []).length} items • Just now</span>
                    </div>
                  </div>
                  <div className="order-value-tag">
                    R {(order.totalPrice || 0).toFixed(2)}
                  </div>
                </div>

                <div className="card-mid">
                  <div className="location-item">
                    <div className="loc-icon"><Package size={18} /></div>
                    <div className="loc-text">
                      <span className="loc-label">Pickup From</span>
                      <span className="loc-value">{order.merchantName || 'Restaurant'}</span>
                    </div>
                  </div>
                  <div className="location-item">
                    <div className="loc-icon"><MapPin size={18} /></div>
                    <div className="loc-text">
                      <span className="loc-label">Delivery To</span>
                      <span className="loc-value">{order.deliveryAddress || 'Address not found'}</span>
                    </div>
                  </div>
                </div>

                <div className="card-bottom">
                  <div className="order-actions-row">
                    <button className="pro-decline-btn" onClick={() => handleDecline(order.id)}>
                      Decline
                    </button>
                    <button className="pro-accept-btn" onClick={() => handleAccept(order.id)}>
                      Accept <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default DriverHome;
