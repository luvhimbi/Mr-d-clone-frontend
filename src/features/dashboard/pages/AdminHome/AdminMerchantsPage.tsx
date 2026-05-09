import { useState, useEffect } from 'react';
import { Search, MapPin, CheckCircle, XCircle, MoreVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminService } from '../../../../services/admin/admin.service';
import type { PageResponse } from '../../../../services/admin/admin.service';
import '../DashboardHome.css';
import './AdminTable.css';

export function AdminMerchantsPage() {
  const [merchantsPage, setMerchantsPage] = useState<PageResponse<any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const size = 10;

  useEffect(() => {
    setLoading(true);
    adminService.getAllMerchants(page, size)
      .then(setMerchantsPage)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const merchantList = Array.isArray(merchantsPage) ? merchantsPage : (merchantsPage?.content || []);

  const filteredMerchants = merchantList.filter(merchant => 
    merchant.restaurantName?.toLowerCase().includes(search.toLowerCase()) || 
    merchant.email?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="dash-home animate-fade-in">
      <div className="dash-header-section flex-between">
        <div>
          <h1 className="dash-welcome-title">Merchant Directory</h1>
          <p className="dash-subtitle">View and manage restaurant partners.</p>
        </div>
      </div>

      <div className="admin-table-controls">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search merchants (current page)..." 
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
                <th>Restaurant Details</th>
                <th>Location</th>
                <th>Status (Now)</th>
                <th style={{ textAlign: 'center' }}>Completed</th>
                <th style={{ textAlign: 'center' }}>Incomplete</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMerchants.map(merchant => (
                <tr key={merchant.id}>
                  <td>
                    <div className="td-user-info">
                      <div className="td-avatar" style={{ backgroundColor: 'var(--color-success-100)', color: 'var(--color-success-700)' }}>
                        {merchant.restaurantName?.charAt(0) || 'M'}
                      </div>
                      <div>
                        <div className="td-primary-text">{merchant.restaurantName}</div>
                        <div className="td-secondary-text">{merchant.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="td-secondary-text" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} />
                      {merchant.address || 'No Address Provided'}
                    </div>
                  </td>
                  <td>
                    {merchant.isOpen ? (
                      <span className="status-badge success"><CheckCircle size={12}/> Open Now</span>
                    ) : (
                      <span className="status-badge error"><XCircle size={12}/> Closed</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="status-badge success" style={{ minWidth: '32px', justifyContent: 'center' }}>
                      {merchant.completedOrders ?? 0}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="status-badge warning" style={{ minWidth: '32px', justifyContent: 'center' }}>
                      {merchant.incompleteOrders ?? 0}
                    </span>
                  </td>
                  <td className="td-secondary-text">
                    {new Date(merchant.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="icon-btn-subtle" title="Options">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredMerchants.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-neutral-500)' }}>
                    No merchants found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {/* Pagination Controls */}
          {merchantsPage && !Array.isArray(merchantsPage) && merchantsPage.totalPages > 1 && (
            <div className="pagination-controls">
              <span className="pagination-info">
                Page {merchantsPage.number + 1} of {merchantsPage.totalPages} ({merchantsPage.totalElements} total)
              </span>
              <div className="pagination-buttons">
                <button 
                  disabled={merchantsPage.first} 
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  className="btn-pagination"
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button 
                  disabled={merchantsPage.last} 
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
