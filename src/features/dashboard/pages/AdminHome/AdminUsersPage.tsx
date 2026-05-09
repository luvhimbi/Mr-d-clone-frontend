import { useState, useEffect } from 'react';
import { Mail, Search, MoreVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminService } from '../../../../services/admin/admin.service';
import type { PageResponse } from '../../../../services/admin/admin.service';
import '../DashboardHome.css';
import './AdminTable.css';

export function AdminUsersPage() {
  const [usersPage, setUsersPage] = useState<PageResponse<any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const size = 10;

  useEffect(() => {
    setLoading(true);
    adminService.getAllUsers(page, size)
      .then(setUsersPage)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const userList = Array.isArray(usersPage) ? usersPage : (usersPage?.content || []);

  const filteredUsers = userList.filter(user => 
    user.email?.toLowerCase().includes(search.toLowerCase()) || 
    user.firstName?.toLowerCase().includes(search.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="dash-home animate-fade-in">
      <div className="dash-header-section flex-between">
        <div>
          <h1 className="dash-welcome-title">User Management</h1>
          <p className="dash-subtitle">View and manage all registered users.</p>
        </div>
      </div>

      <div className="admin-table-controls">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by name or email (current page)..." 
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
                <th>User Details</th>
                <th>Role</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="td-user-info">
                      <div className="td-avatar">{user.firstName?.charAt(0) || 'U'}</div>
                      <div>
                        <div className="td-primary-text">{user.firstName} {user.lastName}</div>
                        <div className="td-secondary-text">
                          <Mail size={12} style={{ display: 'inline', marginRight: '4px' }}/>
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`role-badge role-${user.role?.toLowerCase()}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="td-secondary-text">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="icon-btn-subtle" title="Options">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-neutral-500)' }}>
                    No users found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          
          {/* Pagination Controls */}
          {usersPage && !Array.isArray(usersPage) && usersPage.totalPages > 1 && (
            <div className="pagination-controls">
              <span className="pagination-info">
                Page {usersPage.number + 1} of {usersPage.totalPages} ({usersPage.totalElements} total)
              </span>
              <div className="pagination-buttons">
                <button 
                  disabled={usersPage.first} 
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  className="btn-pagination"
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button 
                  disabled={usersPage.last} 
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
