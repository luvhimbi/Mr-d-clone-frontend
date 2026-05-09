import { useState, useEffect } from 'react';
import { 
  Package, 
  MapPin, 
  ChevronRight, 
  Truck 
} from 'lucide-react';
import { orderService } from '../../../../services/order/order.service';
import type { OrderResponse, OrderStatus } from '../../../../services/order/order.service';
import Swal from 'sweetalert2';
import './DeliveriesPage.css';

export function DeliveriesPage() {
  const [activeOrders, setActiveOrders] = useState<OrderResponse[]>([]);
  const [pastOrders, setPastOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');

  const fetchData = async () => {
    try {
      setLoading(true);
      const orders = await orderService.getDriverOrders();
      setActiveOrders(orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED'));
      setPastOrders(orders.filter(o => o.status === 'DELIVERED' || o.status === 'CANCELLED'));
    } catch (err) {
      console.error('Failed to fetch driver orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateStatus = async (orderId: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus | null = null;
    let confirmText = "";

    if (currentStatus === 'PREPARING' || currentStatus === 'PENDING' || currentStatus === 'READY_FOR_PICKUP') {
      nextStatus = 'OUT_FOR_DELIVERY';
      confirmText = "Mark as Out for Delivery?";
    } else if (currentStatus === 'OUT_FOR_DELIVERY') {
      nextStatus = 'DELIVERED';
      confirmText = "Mark as Delivered?";
    }

    if (!nextStatus) return;

    const result = await Swal.fire({
      title: confirmText,
      text: "This will notify the customer.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: 'var(--color-primary-600)',
      cancelButtonColor: 'var(--color-neutral-400)',
      confirmButtonText: 'Yes, update'
    });

    if (result.isConfirmed) {
      try {
        await orderService.updateDeliveryStatus(orderId, nextStatus);
        Swal.fire('Updated!', `Order is now ${nextStatus.replace(/_/g, ' ')}.`, 'success');
        fetchData();
      } catch (err) {
        Swal.fire('Error', 'Failed to update status', 'error');
      }
    }
  };

  if (loading) {
    return (
      <div className="deliveries-loading">
        <Truck className="animate-bounce" size={48} />
        <p>Loading your deliveries...</p>
      </div>
    );
  }

  const displayedOrders = activeTab === 'active' ? activeOrders : pastOrders;

  return (
    <div className="deliveries-container animate-fade-in">
      <header className="deliveries-header">
        <h1>My Deliveries</h1>
        <div className="deliveries-tabs">
          <button 
            className={`delivery-tab ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
          >
            Active ({activeOrders.length})
          </button>
          <button 
            className={`delivery-tab ${activeTab === 'past' ? 'active' : ''}`}
            onClick={() => setActiveTab('past')}
          >
            Past ({pastOrders.length})
          </button>
        </div>
      </header>

      {displayedOrders.length === 0 ? (
        <div className="deliveries-empty">
          <Package size={56} strokeWidth={1} />
          <h3>No {activeTab} deliveries</h3>
          <p>
            {activeTab === 'active' 
              ? "You don't have any active deliveries right now." 
              : "You haven't completed any deliveries yet."}
          </p>
        </div>
      ) : (
        <div className="deliveries-list">
          {displayedOrders.map(order => (
            <div key={order.id} className="delivery-card">
              <div className="delivery-card-header">
                <div className="delivery-order-info">
                  <span className="order-number">#{order.id.substring(0, 8).toUpperCase()}</span>
                  <span className={`order-status-badge status-${order.status.toLowerCase()}`}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <span className="order-time">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>

              <div className="delivery-card-body">
                <div className="delivery-point">
                  <div className="point-icon pin-merchant"><Package size={14} /></div>
                  <div className="point-details">
                    <span className="point-label">Pickup</span>
                    <span className="point-value">{order.merchantName}</span>
                  </div>
                </div>
                <div className="point-connector" />
                <div className="delivery-point">
                  <div className="point-icon pin-customer"><MapPin size={14} /></div>
                  <div className="point-details">
                    <span className="point-label">Delivery</span>
                    <span className="point-value">{order.deliveryAddress}</span>
                  </div>
                </div>
              </div>

              <div className="delivery-card-footer">
                <div className="order-summary">
                  <span>{order.items.length} items</span>
                  <span className="order-price">R {order.totalPrice.toFixed(2)}</span>
                </div>
                
                {activeTab === 'active' && (
                  <button 
                    className="status-update-btn"
                    onClick={() => handleUpdateStatus(order.id, order.status)}
                  >
                    {order.status === 'OUT_FOR_DELIVERY' ? 'Mark Delivered' : 'Pick Up Order'}
                    <ChevronRight size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DeliveriesPage;
