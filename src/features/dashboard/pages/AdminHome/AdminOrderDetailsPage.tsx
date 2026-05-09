import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Store, User, Car, ShoppingBag, Clock } from 'lucide-react';
import { adminService } from '../../../../services/admin/admin.service';
import '../DashboardHome.css';
import './AdminTable.css';

export function AdminOrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    adminService.getOrderDetails(id)
      .then(setOrder)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="dash-home animate-fade-in">
        <button className="icon-btn-subtle" onClick={() => navigate(-1)} style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} /> Back to Orders
        </button>
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <h3>Order not found</h3>
          <p>The requested order details could not be loaded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-home animate-fade-in">
      <button 
        className="icon-btn-subtle" 
        onClick={() => navigate('/dashboard/admin/orders')} 
        style={{ marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'var(--color-neutral-100)' }}
      >
        <ArrowLeft size={16} /> Back to Orders
      </button>

      <div className="dash-header-section flex-between">
        <div>
          <h1 className="dash-welcome-title">Order Details</h1>
          <p className="dash-subtitle">Order #{order.id.split('-')[0].toUpperCase()}</p>
        </div>
        <span className={`status-badge ${order.status === 'DELIVERED' ? 'success' : order.status === 'CANCELLED' ? 'error' : 'warning'}`} style={{ fontSize: '14px', padding: '8px 16px' }}>
          {order.status}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Parties Involved */}
        <div className="admin-table-container" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '1rem', color: 'var(--color-neutral-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
             Parties Involved
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ color: 'var(--color-primary-500)' }}><Store size={20} /></div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', textTransform: 'uppercase', fontWeight: 600 }}>Merchant</div>
                <div style={{ fontWeight: 500 }}>{order.merchantName}</div>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ color: 'var(--color-success-500)' }}><User size={20} /></div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', textTransform: 'uppercase', fontWeight: 600 }}>Customer</div>
                <div style={{ fontWeight: 500 }}>{order.customerName}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ color: 'var(--color-warning-500)' }}><Car size={20} /></div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', textTransform: 'uppercase', fontWeight: 600 }}>Delivery Driver</div>
                <div style={{ fontWeight: 500, color: order.driverName === 'Unassigned' ? 'var(--color-error-500)' : 'inherit' }}>
                  {order.driverName}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Details */}
        <div className="admin-table-container" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '1rem', color: 'var(--color-neutral-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
             Delivery Route
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ color: 'var(--color-neutral-500)' }}><MapPin size={20} /></div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', textTransform: 'uppercase', fontWeight: 600 }}>Delivery Address</div>
                <div style={{ fontWeight: 500, lineHeight: 1.4 }}>{order.deliveryAddress}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ color: 'var(--color-neutral-500)' }}><Clock size={20} /></div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', textTransform: 'uppercase', fontWeight: 600 }}>Created At</div>
                <div style={{ fontWeight: 500 }}>{new Date(order.createdAt).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="admin-table-container" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '1rem', color: 'var(--color-neutral-700)', display: 'flex', alignItems: 'center', gap: '8px' }}>
           <ShoppingBag size={20} /> Order Items & Billing
        </h3>
        <table className="admin-table" style={{ border: 'none', boxShadow: 'none' }}>
          <thead>
            <tr>
              <th>Item</th>
              <th style={{ textAlign: 'center' }}>Qty</th>
              <th style={{ textAlign: 'right' }}>Price</th>
              <th style={{ textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items?.map((item: any, index: number) => (
              <tr key={index}>
                <td style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt="" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                  )}
                  <span style={{ fontWeight: 500 }}>{item.itemName}</span>
                </td>
                <td style={{ textAlign: 'center' }}>x{item.quantity}</td>
                <td style={{ textAlign: 'right', color: 'var(--color-neutral-500)' }}>R {item.priceAtOrder?.toFixed(2)}</td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>R {(item.priceAtOrder * item.quantity)?.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--color-neutral-200)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ width: '300px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="flex-between" style={{ fontSize: '14px', color: 'var(--color-neutral-500)' }}>
              <span>Subtotal</span>
              <span>R {(order.totalPrice - order.deliveryFee - order.serviceFee)?.toFixed(2)}</span>
            </div>
            <div className="flex-between" style={{ fontSize: '14px', color: 'var(--color-neutral-500)' }}>
              <span>Delivery Fee</span>
              <span>R {order.deliveryFee?.toFixed(2)}</span>
            </div>
            <div className="flex-between" style={{ fontSize: '14px', color: 'var(--color-neutral-500)' }}>
              <span>Service Fee</span>
              <span>R {order.serviceFee?.toFixed(2)}</span>
            </div>
            <div className="flex-between" style={{ fontSize: '18px', fontWeight: 700, marginTop: '8px', paddingTop: '8px', borderTop: '1px solid var(--color-neutral-200)' }}>
              <span>Total</span>
              <span>R {order.totalPrice?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
