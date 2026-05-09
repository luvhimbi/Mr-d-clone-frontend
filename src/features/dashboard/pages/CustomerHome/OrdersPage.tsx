import { useState, useEffect } from 'react';
import { Package, Clock, ChefHat, Truck, CheckCircle2, XCircle, ChevronDown, ChevronUp, MapPin, Star, Utensils } from 'lucide-react';
import Swal from 'sweetalert2';
import { orderService } from '../../../../services/order/order.service';
import type { OrderResponse, OrderStatus } from '../../../../services/order/order.service';
import { ReviewModal } from './components/ReviewModal';
import { Button } from '../../../../components/ui/Button/Button';
import './OrdersPage.css';

const STATUS_CONFIG: Record<OrderStatus, { label: string; icon: React.ReactNode; color: string; step: number }> = {
  PENDING: { label: 'Pending', icon: <Clock size={16} />, color: 'var(--color-warning-500)', step: 1 },
  PREPARING: { label: 'Preparing', icon: <ChefHat size={16} />, color: 'var(--color-info-500, #3b82f6)', step: 2 },
  READY_FOR_PICKUP: { label: 'Ready for Pickup', icon: <CheckCircle2 size={16} />, color: 'var(--color-success-500)', step: 2.5 },
  OUT_FOR_DELIVERY: { label: 'On the way', icon: <Truck size={16} />, color: 'var(--color-primary-600)', step: 3 },
  DELIVERED: { label: 'Delivered', icon: <CheckCircle2 size={16} />, color: 'var(--color-success-500)', step: 4 },
  CANCELLED: { label: 'Cancelled', icon: <XCircle size={16} />, color: 'var(--color-error-500)', step: 0 },
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

function OrderCard({ order, onRefresh }: { order: OrderResponse; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const result = await Swal.fire({
      title: 'Cancel Order?',
      text: 'Are you sure you want to cancel this order? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel it',
      cancelButtonText: 'No, keep it',
      confirmButtonColor: 'var(--color-error-500)',
      background: 'var(--color-neutral-900)',
      color: 'var(--color-neutral-100)',
      customClass: {
        popup: 'swal-custom-popup',
        confirmButton: 'swal-confirm-btn',
        cancelButton: 'swal-cancel-btn'
      }
    });

    if (result.isConfirmed) {
      try {
        setCancelling(true);
        await orderService.cancelOrder(order.id);
        Swal.fire({
          title: 'Cancelled!',
          text: 'Your order has been cancelled successfully.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
          background: 'var(--color-neutral-900)',
          color: 'var(--color-neutral-100)',
        });
        onRefresh();
      } catch (err: any) {
        Swal.fire({
          title: 'Error',
          text: err.message || 'Failed to cancel order',
          icon: 'error',
          background: 'var(--color-neutral-900)',
          color: 'var(--color-neutral-100)',
        });
      } finally {
        setCancelling(false);
      }
    }
  };
  const config = STATUS_CONFIG[order.status];
  const isActive = order.status !== 'DELIVERED' && order.status !== 'CANCELLED';

  return (
    <div className={`order-card ${isActive ? 'order-card--active' : ''}`}>
      {/* Header */}
      <div className="order-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="order-card-left">
          <div className="merchant-avatar-mini">
            {order.merchantName.charAt(0)}
          </div>
          <div className="order-info-text">
            <span className="order-merchant-name">{order.merchantName}</span>
            <span className="order-date">{formatDate(order.createdAt)} · {formatTime(order.createdAt)}</span>
          </div>
        </div>
        <div className="order-card-right">
          <span className="order-status-badge" style={{ background: `${config.color}14`, color: config.color }}>
            {config.icon}
            {config.label}
          </span>
          <span className="order-expand-icon">
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </span>
        </div>
      </div>

      {/* Quick Summary (always visible) */}
      <div className="order-quick-summary">
        <span className="order-item-count">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
        <span className="order-total">R{order.totalPrice.toFixed(2)}</span>
      </div>

      {/* Progress Tracker for active orders */}
      {isActive && (
        <div className="order-progress-track">
          {['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((step, i) => {
            const stepConfig = STATUS_CONFIG[step as OrderStatus];
            const currentStep = STATUS_CONFIG[order.status].step;
            const isCompleted = currentStep > stepConfig.step;
            const isCurrent = currentStep === stepConfig.step;
            return (
              <div key={step} className={`progress-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                <div className="progress-dot" />
                {i < 3 && <div className="progress-line" />}
                <span className="progress-label">{stepConfig.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Expanded Details */}
      {expanded && (
        <div className="order-details animate-fade-in">
          <div className="order-items-list">
            {order.items.map((item, idx) => (
              <div key={idx} className="order-detail-item">
                <div className="order-item-thumb">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.itemName} />
                  ) : (
                    <Utensils size={14} />
                  )}
                </div>
                <span className="order-detail-qty">{item.quantity}×</span>
                <span className="order-detail-name">{item.itemName}</span>
                <span className="order-detail-price">R{(item.priceAtOrder * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="order-detail-footer">
            <div className="order-address-row">
              <MapPin size={14} />
              <span>{order.deliveryAddress}</span>
            </div>
            
            <div className="order-summary-breakdown">
              <div className="order-summary-row">
                <span>Subtotal</span>
                <span>R{(order.totalPrice - (order.deliveryFee || 0) - (order.serviceFee || 0)).toFixed(2)}</span>
              </div>
              <div className="order-summary-row">
                <span>Delivery Fee</span>
                <span>R{(order.deliveryFee || 0).toFixed(2)}</span>
              </div>
              <div className="order-summary-row">
                <span>Service Fee</span>
                <span>R{(order.serviceFee || 0).toFixed(2)}</span>
              </div>
              <div className="order-total-row">
                <span>Total</span>
                <span className="order-total-value">R{order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Button for Delivered Orders */}
      {order.status === 'DELIVERED' && (
        <div className="order-card-actions">
           <Button 
             variant="outline"
             size="sm"
             leftIcon={<Star size={16} />}
             onClick={(e) => {
               e.stopPropagation();
               setIsReviewModalOpen(true);
             }}
           >
             Review Order
           </Button>
        </div>
      )}

      {/* Cancel Button for Pending Orders */}
      {order.status === 'PENDING' && (
        <div className="order-card-actions">
           <Button 
             variant="danger"
             size="sm"
             isLoading={cancelling}
             leftIcon={<XCircle size={16} />}
             onClick={handleCancel}
           >
             Cancel Order
           </Button>
        </div>
      )}

      <ReviewModal 
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        orderId={order.id}
        merchantName={order.merchantName}
        onSuccess={onRefresh}
      />
    </div>
  );
}

type TabFilter = 'active' | 'past';

export function OrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabFilter>('active');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrderHistory();
      setOrders(data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const activeOrders = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const pastOrders = orders.filter(o => o.status === 'DELIVERED' || o.status === 'CANCELLED');

  const displayOrders = activeTab === 'active' ? activeOrders : pastOrders;

  if (loading) {
    return (
      <div className="orders-page-loading">
        <Package size={40} className="animate-pulse" />
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="orders-page animate-fade-in">
      <header className="orders-header">
        <h1>My Orders</h1>
      </header>

      {/* Tab Filters */}
      <div className="orders-tabs">
        <button
          className={`orders-tab ${activeTab === 'active' ? 'orders-tab--active' : ''}`}
          onClick={() => setActiveTab('active')}
        >
          Active
          {activeOrders.length > 0 && <span className="tab-badge">{activeOrders.length}</span>}
        </button>
        <button
          className={`orders-tab ${activeTab === 'past' ? 'orders-tab--active' : ''}`}
          onClick={() => setActiveTab('past')}
        >
          Past Orders
        </button>
      </div>

      {/* Orders List */}
      {displayOrders.length === 0 ? (
        <div className="orders-empty">
          <div className="orders-empty-icon">
            <Package size={56} strokeWidth={1} />
          </div>
          <h2>{activeTab === 'active' ? 'No active orders' : 'No past orders'}</h2>
          <p>
            {activeTab === 'active'
              ? 'When you place an order, it will appear here so you can track it.'
              : 'Your completed and cancelled orders will show up here.'}
          </p>
        </div>
      ) : (
        <div className="orders-list">
          {displayOrders.map(order => (
            <OrderCard key={order.id} order={order} onRefresh={fetchOrders} />
          ))}
        </div>
      )}
    </div>
  );
}

export default OrdersPage;
