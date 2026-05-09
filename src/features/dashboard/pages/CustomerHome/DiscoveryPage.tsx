import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Utensils,
  Star,
  Clock,
  ArrowLeft,
  Plus
} from 'lucide-react';
import Swal from 'sweetalert2';
import { merchantService } from '../../../../services/merchant/merchant.service';
import { menuService } from '../../../../services/merchant/menu.service';
import { cartService } from '../../../../services/cart/cart.service';
import { isMerchantOpen } from '../../../../utils/merchant.utils';
import type { DiscoverItem } from './CustomerHome';
import type { Merchant } from '../../../../types/user.types';
import { systemService, type PlatformStatus } from '../../../../services/system/system.service';
import './DiscoveryPage.css';

export function DiscoveryPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<DiscoverItem[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addingId, setAddingId] = useState<string | null>(null);
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus>({ isOpen: true, openHour: 6, closeHour: 22 });
  const [activeAlerts, setActiveAlerts] = useState<any[]>([]);

  const handleQuickAdd = async (e: React.MouseEvent, item: DiscoverItem) => {
    e.stopPropagation();
    try {
      setAddingId(item.id);
      await cartService.addItem({ menuItemId: item.id, quantity: 1 });

      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        background: 'var(--color-brand-dark)',
        color: '#fff'
      });

      Toast.fire({
        icon: 'success',
        title: `${item.name} added to cart`
      });
    } catch (error: any) {
      if (error.status === 409) {
        // Handle different merchant conflict
        const result = await Swal.fire({
          title: 'Start new cart?',
          text: 'Your cart contains items from a different restaurant. Would you like to clear it and add this item instead?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, start fresh',
          cancelButtonText: 'No, keep current',
          confirmButtonColor: 'var(--color-primary-500)',
          background: 'var(--color-neutral-900)',
          color: '#fff'
        });

        if (result.isConfirmed) {
          await cartService.clearCart();
          await cartService.addItem({ menuItemId: item.id, quantity: 1 });
          Swal.fire({
            icon: 'success',
            title: 'New cart started!',
            timer: 1500,
            showConfirmButton: false,
            background: 'var(--color-neutral-900)',
            color: '#fff'
          });
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Failed to add item to cart',
          background: 'var(--color-neutral-900)',
          color: '#fff'
        });
      }
    } finally {
      setAddingId(null);
    }
  };

  const categories = ['All', 'Burgers', 'Pizza', 'Desserts', 'Beverages'];

  const fetchData = useCallback(async (query: string = '') => {
    setLoading(true);
    try {
      const [merchantsData, itemsData] = await Promise.all([
        merchantService.getAllMerchants(),
        menuService.getAllMenuItems(query)
      ]);
      setMerchants(merchantsData);
      setItems(itemsData as DiscoverItem[]);
    } catch (error) {
      console.error('Failed to fetch discovery data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    systemService.getPlatformStatus().then(setPlatformStatus).catch(console.error);
    systemService.getMyAlerts().then(setActiveAlerts).catch(console.error);
  }, [fetchData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData(searchQuery);
  };

  const filteredItems = selectedCategory === 'All'
    ? items
    : items.filter(item => item.category?.toLowerCase() === selectedCategory.toLowerCase());

  // Group items by category for the "All" view
  const groupedItems = filteredItems.reduce((acc, item) => {
    const cat = item.category || 'Specialties';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, DiscoverItem[]>);

  const renderItem = (item: DiscoverItem) => {
    const merchant = merchants.find(m => m.id === item.merchantId);
    const isMerchantWorking = merchant ? isMerchantOpen(merchant.openingTime, merchant.closingTime) : true;
    const isOpen = platformStatus.isOpen && isMerchantWorking;

    return (
      <div
        key={item.id}
        className={`discover-item-card ${!isOpen ? 'item-closed' : ''}`}
        onClick={() => {
          navigate(`/dashboard/customer/product/${item.id}`, {
            state: {
              product: {
                ...item,
                merchantRating: merchant?.rating || 4.5
              }
            }
          });
        }}
      >
        <div className="discover-item-img-wrapper">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} className="discover-item-img" />
          ) : (
            <div className="discover-item-placeholder">
              <Utensils size={32} />
            </div>
          )}
          <div className="item-price-tag">R{item.price.toFixed(2)}</div>
          {!isOpen && (
             <div className="closed-overlay">
               {!platformStatus.isOpen ? 'APP CLOSED' : 'CLOSED'}
             </div>
           )}
        </div>

        <div className="discover-item-info">
          <div className="item-meta">
            <span className="item-merchant-tag">{item.merchantName}</span>
            <span className="item-rating">
              <Star size={10} fill="currentColor" /> {merchant?.rating?.toFixed(1) || '4.5'}
            </span>
          </div>
          <h3 className="discover-item-name">{item.name}</h3>
          <p className="discover-item-desc">{item.description}</p>
          <div className="item-bottom-row">
            <div className="item-prep-time">
              <Clock size={12} /> 20-30 min
            </div>
            <button
              className="btn-add-quick"
              disabled={addingId === item.id || !isOpen || !platformStatus.isOpen}
              onClick={(e) => handleQuickAdd(e, item)}
              title={!platformStatus.isOpen ? `We reopen at ${String(platformStatus.openHour).padStart(2, '0')}:00` : !isOpen ? 'Restaurant is currently closed' : ''}
            >
              {addingId === item.id ? '...' : (
                <>
                  <Plus size={14} className="btn-icon-left" />
                  {!platformStatus.isOpen ? 'Closed' : isOpen ? 'Add' : 'Next Open'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="discovery-page animate-fade-in">
      <header className="discovery-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </button>
        <div className="discovery-title-group">
          <h1>Marketplace</h1>
          <p>Over {items.length} items from your favorite restaurants</p>
        </div>
      </header>

      {/* System Alerts */}
      {activeAlerts.length > 0 && (
        <div className="system-alerts-container" style={{ margin: '0 0 var(--space-6) 0' }}>
          {activeAlerts.map(alert => (
            <div key={alert.id} className="system-alert-banner">
              <span className="alert-icon">📢</span>
              <p>{alert.message}</p>
            </div>
          ))}
        </div>
      )}

      {!platformStatus.isOpen && (
        <div style={{ background: 'var(--color-brand-dark)', color: 'white', padding: '1rem', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>
          <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.1rem' }}>We are currently sleeping! 🌙</h3>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', opacity: 0.9 }}>
            The app is closed for orders until {String(platformStatus.openHour).padStart(2, '0')}:00. You can browse, but cannot place new orders.
          </p>
        </div>
      )}

      <div className="discovery-controls">
        <form className="discovery-search" onSubmit={handleSearch}>
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search for dishes, cuisines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="discovery-filters-scroll">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="discovery-grid">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="skeleton-card" style={{ height: '280px' }} />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="dash-empty-state">
          <Utensils size={48} strokeWidth={1} />
          <h3>No items found</h3>
          <p>Try adjusting your search or category filter.</p>
          <button className="btn-reset" onClick={() => { setSearchQuery(''); setSelectedCategory('All'); fetchData(); }}>
            Clear all filters
          </button>
        </div>
      ) : selectedCategory === 'All' ? (
        <div className="discovery-sections">
          {Object.entries(groupedItems).map(([category, catItems]) => (
            <section key={category} className="discovery-cat-section">
              <h2 className="discovery-section-title">{category}</h2>
              <div className="discovery-grid">
                {catItems.map(renderItem)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="discovery-grid">
          {filteredItems.map(renderItem)}
        </div>
      )}
    </div>
  );
}

export default DiscoveryPage;
