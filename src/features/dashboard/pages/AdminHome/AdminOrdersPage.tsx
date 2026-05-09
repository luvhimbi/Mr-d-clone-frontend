import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FileText, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { adminService } from '../../../../services/admin/admin.service';
import type { PageResponse } from '../../../../services/admin/admin.service';
import '../DashboardHome.css';
import './AdminTable.css';

export function AdminOrdersPage() {
  const [ordersPage, setOrdersPage] = useState<PageResponse<any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const size = 10;
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    adminService.getAllOrders(page, size)
      .then(setOrdersPage)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const orderList = Array.isArray(ordersPage) ? ordersPage : (ordersPage?.content || []);

  const filteredOrders = orderList.filter(order => 
    order.id?.toLowerCase().includes(search.toLowerCase()) || 
    order.merchantName?.toLowerCase().includes(search.toLowerCase()) ||
    order.customerName?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="dash-home animate-fade-in">
      <div className="dash-header-section flex-between">
        <div>
          <h1 className="dash-welcome-title">System Orders</h1>
          <p className="dash-subtitle">Track and manage all orders placed on the platform.</p>
        </div>
      </div>

      <div className="admin-table-controls">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search Order ID, Merchant, or Customer (current page)..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-search-input"
          />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID & Date</th>
                <th>Status</th>
                <th>Merchant</th>
                <th>Customer</th>
                <th>Driver</th>
                <th>Total</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td>
                    <div className="td-user-info">
                      <div className="td-avatar" style={{ backgroundColor: 'var(--color-primary-50)', color: 'var(--color-primary-600)' }}>
                        <FileText size={18} />
                      </div>
                      <div>
                        <div className="td-primary-text" style={{ fontSize: '12px' }}>
                          #{order.id.split('-')[0].toUpperCase()}
                        </div>
                        <div className="td-secondary-text">
                          {new Date(order.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                     <span className={`status-badge ${order.status === 'DELIVERED' ? 'success' : order.status === 'CANCELLED' ? 'error' : 'warning'}`}>
                       {order.status}
                     </span>
                  </td>
                  <td className="td-secondary-text">
                    {order.merchantName}
                  </td>
                  <td className="td-secondary-text">
                    {order.customerName}
                  </td>
                  <td className="td-secondary-text">
                    {order.driverName}
                  </td>
                  <td className="td-primary-text">
                    R {order.totalPrice?.toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="icon-btn-subtle" 
                      title="View Details"
                      onClick={() => navigate(`/dashboard/admin/orders/${order.id}`)}
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-neutral-500)' }}>
                    No orders found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {/* Pagination Controls */}
          {ordersPage && !Array.isArray(ordersPage) && ordersPage.totalPages > 1 && (
            <div className="pagination-controls">
              <span className="pagination-info">
                Page {ordersPage.number + 1} of {ordersPage.totalPages} ({ordersPage.totalElements} total)
              </span>
              <div className="pagination-buttons">
                <button 
                  disabled={ordersPage.first} 
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  className="btn-pagination"
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button 
                  disabled={ordersPage.last} 
                  onClick={() => setPage(p => p + 1)}
                  className="btn-pagination"
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
