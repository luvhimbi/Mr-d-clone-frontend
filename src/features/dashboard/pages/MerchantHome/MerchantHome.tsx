import { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  Package,
  Settings,
  Plus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../../../../services/user/user.service';
import { merchantService } from '../../../../services/merchant/merchant.service';
import { StoreSettingsModal } from '../ProfilePage/StoreSettingsModal';
import type { Merchant } from '../../../../types/user.types';
import { formatTime } from '../../../../utils/merchant.utils';
import './MerchantHome.css';

export function MerchantHome() {
  const navigate = useNavigate();
  const storedUser = getCurrentUser();
  const [profile, setProfile] = useState<Merchant | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);

  useEffect(() => {
    if (storedUser && storedUser.role !== 'MERCHANT') {
      const targetDashboard = `/dashboard/${storedUser.role.toLowerCase()}`;
      navigate(targetDashboard, { replace: true });
      return;
    }
    loadProfile();
  }, [storedUser?.role]);

  const loadProfile = async () => {
    if (!storedUser?.userId) return;
    try {
      const data = await merchantService.getMerchantById(storedUser.userId);
      setProfile(data);
      setIsOpen(data.isOpen);
    } catch (err) {
      console.error('Failed to load merchant profile:', err);
    }
  };

  const toggleStatus = async () => {
    // In a real app, this would call merchantService.updateMerchantStatus
    setIsOpen(!isOpen);
  };

  return (
    <div className="merch-home animate-fade-in">
      {/* Dynamic Header */}
      <header className="merch-welcome-header">
        <div className="header-text">
          <h1>Welcome, {profile?.restaurantName || storedUser?.email?.split('@')[0]}</h1>
          <p>Your restaurant's command center is ready.</p>
        </div>
      </header>

      {/* Premium Status Banner (White Theme) */}
      <div className={`merch-status-box ${isOpen ? 'online' : ''}`}>
        <div className="status-ring">
          <div className="status-pulse"></div>
          <UtensilsCrossed size={28} />
        </div>
        
        <div className="merch-status-content">
          <div className="status-title-row">
            <h3 className="merch-status-title">
              {isOpen ? 'Always Open' : 'Currently Resting'}
            </h3>
            <span className="status-badge">{isOpen ? 'Active' : 'Offline'}</span>
          </div>
          <p className="merch-status-desc">
            {isOpen 
              ? `Your restaurant is accepting orders. Hours: ${formatTime(profile?.openingTime ?? null)} - ${formatTime(profile?.closingTime ?? null)}` 
              : 'Switch to active status when you are ready to start cooking.'}
          </p>
        </div>

        <div className="status-control">
          <div className="ios-switch" onClick={toggleStatus}>
            <div className="switch-knob"></div>
          </div>
        </div>
      </div>


      {/* Navigation Hub */}
      <h2 className="dash-section-title" style={{ marginBottom: 'var(--space-6)' }}>Management Hub</h2>
      <div className="merch-nav-hub">
        <div className="hub-card" onClick={() => navigate('/dashboard/merchant/menu')}>
          <div className="hub-icon-box">
            <UtensilsCrossed size={22} />
          </div>
          <div className="hub-text">
            <span className="hub-title">Menu Builder</span>
            <span className="hub-desc">Manage categories, dishes and pricing</span>
          </div>
        </div>

        <div className="hub-card" onClick={() => navigate('/dashboard/merchant/orders')}>
          <div className="hub-icon-box">
            <Package size={22} />
          </div>
          <div className="hub-text">
            <span className="hub-title">Order Logistics</span>
            <span className="hub-desc">Accept and fulfill live customer requests</span>
          </div>
        </div>

        <div className="hub-card" onClick={() => setIsStoreModalOpen(true)}>
          <div className="hub-icon-box">
            <Settings size={22} />
          </div>
          <div className="hub-text">
            <span className="hub-title">Store Logistics</span>
            <span className="hub-desc">Update business hours and contact info</span>
          </div>
        </div>

        <div className="hub-card" onClick={() => navigate('/dashboard/merchant/menu')}>
          <div className="hub-icon-box">
            <Plus size={22} />
          </div>
          <div className="hub-text">
            <span className="hub-title">Quick Add</span>
            <span className="hub-desc">Instantly list a new signature dish</span>
          </div>
        </div>
      </div>

      <StoreSettingsModal 
        isOpen={isStoreModalOpen}
        onClose={() => setIsStoreModalOpen(false)}
        merchantProfile={profile}
        onSuccess={loadProfile}
      />
    </div>
  );
}


export default MerchantHome;
