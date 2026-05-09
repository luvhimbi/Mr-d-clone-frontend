import { useState, useEffect } from 'react';
import { Package, Clock, ChefHat, Truck, CheckCircle2, XCircle, MapPin } from 'lucide-react';
import { orderService } from '../../../../services/order/order.service';
import type { OrderResponse, OrderStatus } from '../../../../services/order/order.service';
import { getCurrentUser } from '../../../../services/user/user.service';
import Swal from 'sweetalert2';
import './MerchantOrdersPage.css';

const STATUS_CONFIG: Record<OrderStatus, { label: string; icon: React.ReactNode; color: string }> = {
  PENDING: { label: 'New', icon: <Clock size={16} />, color: '#f59e0b' },
  PREPARING: { label: 'Preparing', icon: <ChefHat size={16} />, color: '#3b82f6' },
  READY_FOR_PICKUP: { label: 'Ready', icon: <CheckCircle2 size={16} />, color: '#10b981' },
  OUT_FOR_DELIVERY: { label: 'En Route', icon: <Truck size={16} />, color: '#ef4444' },
  DELIVERED: { label: 'Delivered', icon: <CheckCircle2 size={16} />, color: '#22c55e' },
  CANCELLED: { label: 'Cancelled', icon: <XCircle size={16} />, color: '#ef4444' },
};

const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; label: string; icon: React.ReactNode }>> = {
  PENDING: { status: 'PREPARING', label: 'Start Preparing', icon: <ChefHat size={18} /> },
  PREPARING: { status: 'READY_FOR_PICKUP', label: 'Mark Ready for Pickup', icon: <Package size={18} /> },
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}


function timeAgo(dateStr: string): string {
  const now = new Date();
  const d = new Date(dateStr);
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return formatDate(dateStr);
}

type TabFilter = 'active' | 'completed';

export function MerchantOrdersPage() {
  const user = getCurrentUser();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabFilter>('active');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getMerchantOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to fetch merchant orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Role protection - Redirect non-merchants
    if (user && user.role !== 'MERCHANT') {
      window.location.href = `/dashboard/${user.role.toLowerCase()}`;
      return;
    }

    fetchOrders();
    // Poll every 30s for new orders
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [user?.role]);

  const activeOrders = orders.filter(o => o.status === 'PENDING' || o.status === 'PREPARING' || o.status === 'READY_FOR_PICKUP' || o.status === 'OUT_FOR_DELIVERY');
  const completedOrders = orders.filter(o => o.status === 'DELIVERED' || o.status === 'CANCELLED');
  const displayOrders = activeTab === 'active' ? activeOrders : completedOrders;

  const totalEarnings = orders
    .filter(o => o.status === 'DELIVERED')
    .reduce((sum, o) => sum + (o.totalPrice - (o.deliveryFee || 0) - (o.serviceFee || 0)), 0);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const updated = await orderService.updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
      Swal.fire({
        title: 'Status Updated',
        text: `Order is now "${STATUS_CONFIG[newStatus].label}"`,
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
        customClass: { popup: 'swal-custom-popup' },
      });
    } catch (err) {
      console.error('Failed to update status:', err);
      Swal.fire({
        title: 'Error',
        text: 'Failed to update order status.',
        icon: 'error',
        customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn' },
      });
    }
  };

  if (loading) {
    return (
      <div className="merch-orders-loading">
        <Package size={48} className="animate-pulse fade-in-out" />
        <p>Syncing your kitchen...</p>
      </div>
    );
  }

  return (
    <div className="merch-orders-page animate-fade-in">
      <header className="merch-orders-header">
        <div className="merch-title-group">
          <h1>Command Center</h1>
          <p className="merch-subtitle">Optimizing your kitchen's performance today</p>
        </div>
        
        <div className="merch-header-actions">
          <div className="merch-earnings-pill">
            <div className="earnings-icon-pulse">
              <Package size={18} />
            </div>
            <div className="earnings-data">
              <span className="earnings-label">Today's Revenue</span>
              <span className="earnings-value">R{totalEarnings.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Modern Kitchen Stats Bar */}
      <div className="kitchen-stats-grid">
        <div className="kitchen-stat-item urgent">
          <div className="stat-circle">
            <span className="stat-number">{orders.filter(o => o.status === 'PENDING').length}</span>
          </div>
          <div className="stat-info">
            <span className="stat-title">New Requests</span>
            <span className="stat-desc">Awaiting acceptance</span>
          </div>
        </div>
        <div className="kitchen-stat-item active">
          <div className="stat-circle">
            <span className="stat-number">{orders.filter(o => o.status === 'PREPARING').length}</span>
          </div>
          <div className="stat-info">
            <span className="stat-title">In Kitchen</span>
            <span className="stat-desc">Currently cooking</span>
          </div>
        </div>
        <div className="kitchen-stat-item success">
          <div className="stat-circle">
            <span className="stat-number">{orders.filter(o => o.status === 'DELIVERED').length}</span>
          </div>
          <div className="stat-info">
            <span className="stat-title">Served Today</span>
            <span className="stat-desc">Successful orders</span>
          </div>
        </div>
      </div>

      {/* Tabs / Filter Navigation */}
      <div className="merch-navigation">
        <div className="tab-pill-container">
          <button
            className={`tab-pill ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
          >
            <Clock size={16} />
            <span>Active Operations</span>
            {activeOrders.length > 0 && <span className="tab-count">{activeOrders.length}</span>}
          </button>
          <button
            className={`tab-pill ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            <CheckCircle2 size={16} />
            <span>Success History</span>
          </button>
        </div>
      </div>

      {/* Orders Interface */}
      {displayOrders.length === 0 ? (
        <div className="merch-empty-state">
          <div className="empty-visual">
            <div className="visual-ring">
              <ChefHat size={48} strokeWidth={1} />
            </div>
          </div>
          <h2>Your kitchen is ready</h2>
          <p>Orders will appear here as soon as customers start their culinary journey with you.</p>
        </div>
      ) : (
        <div className="merch-orders-grid">
          {displayOrders.map((order, index) => {
            const config = STATUS_CONFIG[order.status];
            const nextAction = NEXT_STATUS[order.status];
            const isUrgent = order.status === 'PENDING';
            
            return (
              <div 
                key={order.id} 
                className={`order-interactive-card ${isUrgent ? 'urgent' : ''} animate-slide-up`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="order-card-header">
                  <div className="order-identity">
                    <span className="order-ref">#{order.id.substring(0, 6).toUpperCase()}</span>
                    <span className="order-timer">
                      <Clock size={12} />
                      {timeAgo(order.createdAt)}
                    </span>
                  </div>
                  <div className="merch-status-badge" style={{ '--color': config.color } as any}>
                    {config.icon}
                    <span>{config.label}</span>
                  </div>
                </div>

                <div className="order-content-main">
                  <div className="order-items-summary">
                    <div className="items-header">
                      <h3>Inventory</h3>
                      <span className="items-count">{order.items.length} positions</span>
                    </div>
                    <div className="items-scroller">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="order-item-chip">
                          <span className="item-qty">{item.quantity}</span>
                          <span className="item-name">{item.itemName}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="order-logistics">
                    <div className="logistic-tile">
                      <MapPin size={14} />
                      <span className="address-snippet">{order.deliveryAddress}</span>
                    </div>
                    <div className="logistic-tile financial">
                      <span>R{order.totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {nextAction && (
                  <div className="order-card-actions">
                    <button
                      className={`btn-action-primary ${isUrgent ? 'pulse' : ''}`}
                      onClick={() => handleUpdateStatus(order.id, nextAction.status)}
                    >
                      {nextAction.icon}
                      {nextAction.label}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MerchantOrdersPage;
