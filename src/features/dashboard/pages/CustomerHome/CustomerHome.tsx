import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Utensils,
  ChevronRight,
  Plus
} from 'lucide-react';
import Swal from 'sweetalert2';
import { getCurrentUser, getUserById } from '../../../../services/user/user.service';
import { addressService } from '../../../../services/address/address.service';
import { merchantService } from '../../../../services/merchant/merchant.service';
import { menuService } from '../../../../services/merchant/menu.service';
import { cartService } from '../../../../services/cart/cart.service';
import type { Address } from '../../../../services/address/address.service';
import type { MenuItem } from '../../../../types/menu.types';
import type { Merchant, User } from '../../../../types/user.types';
import { systemService } from '../../../../services/system/system.service';
import type { PlatformStatus } from '../../../../services/system/system.service';
import { isMerchantOpen, formatTime } from '../../../../utils/merchant.utils';
import { AddAddressModal } from '../../../address/components/AddAddressModal';
import { LocationPermissionModal } from '../../../address/components/LocationPermissionModal';
import { AddressSelectorModal } from '../../../address/components/AddressSelectorModal';
import '../DashboardHome.css';
import './CustomerHome.css';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

// Extended item type for discovery
export interface DiscoverItem extends MenuItem {
  merchantName: string;
  merchantId: string;
}

export function CustomerHome() {
  const navigate = useNavigate();
  const storedUser = getCurrentUser();
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [discoveryLoading, setDiscoveryLoading] = useState(true);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [exploreItems, setExploreItems] = useState<DiscoverItem[]>([]);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus>({ isOpen: true, openHour: 6, closeHour: 22 });
  const [activeAlerts, setActiveAlerts] = useState<any[]>([]);
  
  const [selectedAddress, setSelectedAddress] = useState<any | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [isSelectorModalOpen, setIsSelectorModalOpen] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');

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
        const result = await Swal.fire({
          title: 'Start new cart?',
          text: 'Your cart contains items from a different restaurant. Clear and replace?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: 'var(--color-primary-500)',
          background: 'var(--color-neutral-900)',
          color: '#fff'
        });

        if (result.isConfirmed) {
          await cartService.clearCart();
          await cartService.addItem({ menuItemId: item.id, quantity: 1 });
        }
      }
    } finally {
      setAddingId(null);
    }
  };

  // 1. Fetch User Profile
  useEffect(() => {
    if (storedUser?.userId) {
      getUserById(storedUser.userId).then(setUserProfile).catch(console.error);
    }
  }, [storedUser?.userId]);

  // 2. Fetch Addresses
  const fetchAddresses = useCallback(async () => {
    try {
      const data = await addressService.getMyAddresses();
      setAddresses(data);
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // 3. Fetch Discovery Data (All available items across merchants)
  const fetchDiscovery = useCallback(async () => {
    setDiscoveryLoading(true);
    
    try {
      const merchantsData = await merchantService.getAllMerchants();
      setMerchants(merchantsData);
    } catch (error) {
      console.error('Merchants fetch failed:', error);
    }

    try {
      const items = await menuService.getAllMenuItems();
      setExploreItems(items.sort(() => 0.5 - Math.random()).slice(0, 10) as DiscoverItem[]);
    } catch (error) {
      console.error('Menu items fetch failed:', error);
    } finally {
      setDiscoveryLoading(false);
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) {
      fetchDiscovery();
      return;
    }

    try {
      setDiscoveryLoading(true);
      const items = await menuService.getAllMenuItems(searchQuery);
      setExploreItems(items as DiscoverItem[]);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setDiscoveryLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
    fetchDiscovery();
    systemService.getPlatformStatus().then(setPlatformStatus).catch(console.error);
    systemService.getMyAlerts().then(setActiveAlerts).catch(console.error);
  }, [fetchAddresses, fetchDiscovery]);

  const performGeolocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_TOKEN}&types=address&limit=1`
          );
          const data = await response.json();
          
          if (data.features && data.features.length > 0) {
            const feature = data.features[0];
            const result = {
              fullAddress: feature.text + ' ' + (feature.address || ''),
              streetNumber: feature.address || '',
              streetName: feature.text || '',
              suburb: feature.context?.find((c: any) => c.id.includes('neighborhood'))?.text || '',
              city: feature.context?.find((c: any) => c.id.includes('place'))?.text || '',
              postalCode: feature.context?.find((c: any) => c.id.includes('postcode'))?.text || '',
              latitude,
              longitude
            };
            
            setSelectedAddress(result);
            setIsSelectorModalOpen(false);
            setTimeout(() => {
              setIsAddModalOpen(true);
            }, 100);
          } else {
            alert('Could not find an address for your current location.');
          }
        } catch (error) {
          console.error('Reverse geocoding failed:', error);
          alert('Failed to determine your address. Please enter it manually.');
        } finally {
          setGeoLoading(false);
        }
      },
      (error) => {
        setGeoLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          alert('Permission denied. Please enable location access or search manually.');
        } else {
          alert('Error getting location: ' + error.message);
        }
      }
    );
  };

  const handleSwitchAddress = async (address: Address) => {
    if (!address.default) {
      try {
        await addressService.setDefaultAddress(address.id);
        fetchAddresses();
      } catch (error) {
        console.error('Failed to set default address:', error);
      }
    }
  };

  const activeAddress = addresses.find(a => a.default) || addresses[0];
  const displayName = userProfile?.firstName || storedUser?.email?.split('@')[0] || 'there';

  return (
    <div className="dash-home animate-fade-in">
      {/* System Alerts */}
      {activeAlerts.length > 0 && (
        <div className="system-alerts-container">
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
            The app is closed for orders from {String(platformStatus.closeHour).padStart(2, '0')}:00 to {String(platformStatus.openHour).padStart(2, '0')}:00. 
            You can browse, but cannot place new orders until morning.
          </p>
        </div>
      )}
      {/* Welcome & Delivery Selection */}
      <div className="dash-header-section">
        <h1 className="dash-welcome-title">
          Welcome back, {displayName}
        </h1>
        
        <div className="delivery-status-pill">
          <MapPin size={14} className="pill-icon" />
          <span className="pill-label">Delivering to:</span>
          <span className="pill-address">
            {loading ? '...' : addresses.length > 0 ? activeAddress.streetAddress : 'Set location'}
          </span>
          <button 
            className="pill-change-btn"
            onClick={() => setIsSelectorModalOpen(true)}
          >
            Change
          </button>
        </div>
      </div>

      {/* Main Search Bar */}
      <div className="dash-hero-search">
        <form className="hero-search-wrapper" onSubmit={handleSearch}>
          <Search size={22} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search stores, cuisines or dishes..." 
            className="hero-search-input" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="hero-search-btn">Find Food</button>
        </form>
      </div>

      {/* ── Discovery Section: All for Sale ── */}
      <section className="dash-section">
        <div className="section-header">
           <h2 className="dash-section-title">Explore Delicious Dishes</h2>
            <button className="btn-see-all" onClick={() => navigate('/dashboard/customer/discovery')}>
              See All <ChevronRight size={14} />
            </button>
        </div>
        
        {discoveryLoading ? (
          <div className="discovery-loader">
            {[1, 2, 3, 4].map(i => <div key={i} className="skeleton-card" />)}
          </div>
        ) : exploreItems.length === 0 ? (
          <div className="dash-empty-state">
            <Utensils size={40} strokeWidth={1.2} />
            <h3>No items available near you</h3>
            <p>Try changing your location to see more options.</p>
          </div>
        ) : (
          <div className="dishes-scroll-row">
            {exploreItems.map((item) => {
              const merchant = merchants.find(m => m.id === item.merchantId);
              const isMerchantWorking = merchant ? isMerchantOpen(merchant.openingTime, merchant.closingTime) : true;
              const isOpen = platformStatus.isOpen && isMerchantWorking;
              
              return (
                <div 
                  key={item.id} 
                  className={`dish-scroll-card ${!isOpen ? 'item-closed' : ''}`}
                  onClick={() => {
                    navigate(`/dashboard/customer/product/${item.id}`, { 
                      state: { 
                        product: { 
                          ...item, 
                          merchantRating: merchant?.rating || 0 
                        } 
                      } 
                    });
                  }}
                >
                  <div className="dish-scroll-img-wrapper">
                     {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="dish-scroll-img" />
                     ) : (
                        <div className="dish-scroll-placeholder">
                          <Utensils size={24} />
                        </div>
                     )}
                     {!isOpen && (
                       <div className="dish-closed-tag">
                         {!platformStatus.isOpen 
                           ? `APP CLOSED • Reopens ${String(platformStatus.openHour).padStart(2, '0')}:00` 
                           : `CLOSED • Opens ${formatTime(merchant?.openingTime ?? null)}`}
                       </div>
                     )}
                  </div>
                  <div className="dish-scroll-info">
                    <h3 className="dish-scroll-name">{item.name}</h3>
                    <div className="dish-scroll-bottom">
                      <span className="dish-scroll-price">R{item.price.toFixed(2)}</span>
                      <button 
                        className="btn-dish-quick-add"
                        disabled={addingId === item.id || !isOpen || !platformStatus.isOpen}
                        onClick={(e) => handleQuickAdd(e, item)}
                        title={!isOpen ? `Opens at ${formatTime(merchant?.openingTime ?? null)}` : ''}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Merchants Section */}
      {!discoveryLoading && merchants.length > 0 && (
          <section className="dash-section mt-8">
            <div className="section-header-compact">
              <h2 className="dash-section-title">Popular restaurants around you</h2>
              <p className="dash-section-subtitle">people's experience with it</p>
            </div>
            <div className="merchants-scroll-row">
               {merchants.map(merchant => {
                  const isOpen = isMerchantOpen(merchant.openingTime, merchant.closingTime);
                  return (
                    <div 
                      key={merchant.id} 
                      className={`merchant-mini-card ${!isOpen ? 'merchant-closed' : ''}`}
                      onClick={() => navigate(`/dashboard/customer/merchant/${merchant.id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                       <div className="merchant-avatar">
                          {merchant.restaurantName.charAt(0)}
                          <div className={`status-dot ${isOpen ? 'online' : 'offline'}`}></div>
                       </div>
                       <div className="merchant-mini-info">
                         <span className="merchant-name-limit">{merchant.restaurantName}</span>
                         {!isOpen && <span className="merchant-closed-label">Closed</span>}
                       </div>
                    </div>
                  );
               })}
            </div>
         </section>
      )}



      {/* Modals */}
      <AddAddressModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        initialData={selectedAddress}
        onSuccess={fetchAddresses}
      />

      <LocationPermissionModal 
        isOpen={isPermissionModalOpen}
        onClose={() => setIsPermissionModalOpen(false)}
        onAllow={performGeolocation}
      />

      <AddressSelectorModal 
        isOpen={isSelectorModalOpen}
        onClose={() => setIsSelectorModalOpen(false)}
        addresses={addresses}
        onSelect={handleSwitchAddress}
        isLoading={geoLoading}
        onGeolocate={() => {
          performGeolocation();
        }}
        onAddNew={() => {
          setIsSelectorModalOpen(false);
          // Small delay to ensure selector modal closes and clean up state
          setTimeout(() => {
            setSelectedAddress(null);
            setIsAddModalOpen(true);
          }, 100);
        }}
        onRefresh={fetchAddresses}
      />
    </div>
  );
}

export default CustomerHome;
