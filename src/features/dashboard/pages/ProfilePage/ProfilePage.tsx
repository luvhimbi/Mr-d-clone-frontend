import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { getCurrentUser, getUserById } from '../../../../services/user/user.service';
import { logout } from '../../../../services/auth/auth.service';
import { addressService } from '../../../../services/address/address.service';
import type { Address } from '../../../../services/address/address.service';
import { useTheme } from '../../../../app/providers/ThemeProvider';
import { Button } from '../../../../components/ui/Button/Button';
import { AddAddressModal } from '../../../address/components/AddAddressModal';
import { EditProfileModal } from './EditProfileModal';
import type { User as UserProfile } from '../../../../types/user.types';
import {
  User,
  Mail,
  Shield,
  LogOut,
  Truck,
  Store,
  ShoppingBag,
  ChevronRight,
  Bell,
  Lock,
  HelpCircle,
  FileText,
  MapPin,
  Trash2,
  CheckCircle2,
  Plus,
  Sun,
  Moon,
  Phone,
  Edit2,
} from 'lucide-react';
import './ProfilePage.css';

const roleDisplayNames: Record<string, string> = {
  customer: 'Customer',
  merchant: 'Merchant Partner',
  driver: 'Driver Partner',
  admin: 'Administrator',
};

const roleIcons: Record<string, React.ReactNode> = {
  customer: <ShoppingBag size={20} />,
  merchant: <Store size={20} />,
  driver: <Truck size={20} />,
  admin: <Shield size={20} />,
};

export function ProfilePage() {
  const navigate = useNavigate();
  const storedUser = getCurrentUser();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [fullProfile, setFullProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);

  const role = (storedUser?.role || 'customer').toLowerCase();
  const email = storedUser?.email || 'user@example.com';
  const displayName = fullProfile ? `${fullProfile.firstName} ${fullProfile.lastName}` : email;

  useEffect(() => {
    if (storedUser?.userId) {
      loadProfile();
    }
  }, [storedUser?.userId]);

  const loadProfile = async () => {
    if (!storedUser?.userId) return;
    setLoadingProfile(true);
    try {
      const profile = await getUserById(storedUser.userId);
      setFullProfile(profile);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    if (role === 'customer') {
      fetchAddresses();
    }
  }, [role]);

  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const data = await addressService.getMyAddresses();
      setAddresses(data);
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleEditClick = (address: Address) => {
    setEditingAddress(address);
    setIsEditModalOpen(true);
  };

  const handleDeleteAddress = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const result = await Swal.fire({
      title: 'Remove Address?',
      text: 'Are you sure you want to delete this delivery address?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#E8372C',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
      color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717',
    });

    if (result.isConfirmed) {
      try {
        await addressService.deleteAddress(id);
        setAddresses(addresses.filter(a => a.id !== id));
        Swal.fire({
          title: 'Deleted',
          text: 'Address has been removed.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false,
          background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
          color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717',
        });
      } catch (error) {
        console.error('Failed to delete address:', error);
      }
    }
  };

  const handleSetDefault = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await addressService.setDefaultAddress(id);
      fetchAddresses(); // Refresh to update all statuses
    } catch (error) {
      console.error('Failed to set default address:', error);
    }
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'Sign Out?',
      text: 'Are you sure you want to sign out of your account?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#E8372C',
      cancelButtonColor: '#737373',
      confirmButtonText: 'Yes, sign out',
      cancelButtonText: 'Cancel',
      background: resolvedTheme === 'dark' ? '#262626' : '#FFFFFF',
      color: resolvedTheme === 'dark' ? '#FFFFFF' : '#171717',
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        navigate('/');
      }
    });
  };

  return (
    <div className="profile-page">
      {/* Profile Header Card */}
      <div className="profile-header-card">
        <div className="profile-avatar">
          <User size={40} strokeWidth={1.5} />
        </div>
        <div className="profile-identity">
          <h1 className="profile-email">{displayName}</h1>
          <p className="profile-sub-email">{email}</p>
          <div className="profile-role-badge">
            {roleIcons[role]}
            <span>{roleDisplayNames[role] || 'User'}</span>
          </div>
        </div>
      </div>

      {/* Account Section */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h2 className="profile-section-title">Account</h2>
          <button className="profile-add-btn" onClick={() => setIsEditProfileModalOpen(true)}>
            <Edit2 size={16} />
            <span>Edit</span>
          </button>
        </div>
        <div className="profile-card">
          <div className="profile-row">
            <div className="profile-row-left">
              <User size={18} />
              <div>
                <p className="profile-row-label">Full Name</p>
                <p className="profile-row-value">
                  {loadingProfile ? 'Loading...' : `${fullProfile?.firstName} ${fullProfile?.lastName}`}
                </p>
              </div>
            </div>
          </div>
          <div className="profile-row">
            <div className="profile-row-left">
              <Mail size={18} />
              <div>
                <p className="profile-row-label">Email</p>
                <p className="profile-row-value">{email}</p>
              </div>
            </div>
          </div>
          <div className="profile-row">
            <div className="profile-row-left">
              <Phone size={18} />
              <div>
                <p className="profile-row-label">Phone Number</p>
                <p className="profile-row-value">{loadingProfile ? 'Loading...' : fullProfile?.phoneNumber || 'Not set'}</p>
              </div>
            </div>
          </div>
          <div className="profile-row">
            <div className="profile-row-left">
              <Shield size={18} />
              <div>
                <p className="profile-row-label">Account Type</p>
                <p className="profile-row-value">{roleDisplayNames[role]}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Addresses Section */}
      {role === 'customer' && (
        <section className="profile-section">
          <div className="profile-section-header">
            <h2 className="profile-section-title">Saved Addresses</h2>
            <button className="profile-add-btn" onClick={() => setIsEditModalOpen(true)}>
              <Plus size={16} />
              <span>Add New</span>
            </button>
          </div>
          <div className="profile-card">
            {loadingAddresses ? (
              <div className="profile-loader-row">Loading addresses...</div>
            ) : addresses.length === 0 ? (
              <div className="profile-empty-row">No saved addresses found.</div>
            ) : (
              addresses.map((addr) => (
                <div 
                  key={addr.id} 
                  className={`profile-address-row ${addr.default ? 'default' : ''}`}
                  onClick={() => handleEditClick(addr)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="profile-address-main">
                    <div className="profile-address-icon">
                      <MapPin size={18} />
                    </div>
                    <div className="profile-address-info">
                      <p className="profile-address-street">
                        {addr.streetAddress}
                        {addr.default && <span className="default-badge">DEFAULT</span>}
                      </p>
                      <p className="profile-address-details">
                        {addr.unitNumber && `Unit ${addr.unitNumber}, `}
                        {addr.buildingName && `${addr.buildingName}, `}
                        {addr.suburb}, {addr.city}
                      </p>
                    </div>
                  </div>
                  <div className="profile-address-actions">
                    {!addr.default && (
                      <button 
                        className="profile-addr-action-btn" 
                        title="Set as Default"
                        onClick={(e) => handleSetDefault(e, addr.id)}
                      >
                        <CheckCircle2 size={18} />
                      </button>
                    )}
                    <button 
                      className="profile-addr-action-btn delete" 
                      title="Delete Address"
                      onClick={(e) => handleDeleteAddress(e, addr.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      <EditProfileModal 
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
        userProfile={fullProfile}
        onSuccess={loadProfile}
      />

      <AddAddressModal 
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingAddress(null);
        }}
        initialData={null}
        editData={editingAddress || undefined}
        onSuccess={fetchAddresses}
      />

      {/* Role Specific Section */}
      {role === 'driver' && (
        <section className="profile-section">
          <h2 className="profile-section-title">Driver Info</h2>
          <div className="profile-card">
            <button className="profile-action-row" onClick={() => navigate(`/dashboard/driver/deliveries`)}>
              <div className="profile-row-left">
                <Truck size={18} />
                <span>My Deliveries</span>
              </div>
              <ChevronRight size={16} />
            </button>
            <button className="profile-action-row" onClick={() => navigate(`/dashboard/driver/earnings`)}>
              <div className="profile-row-left">
                <ShoppingBag size={18} />
                <span>Earnings</span>
              </div>
              <ChevronRight size={16} />
            </button>
          </div>
        </section>
      )}

      {role === 'merchant' && (
        <section className="profile-section">
          <h2 className="profile-section-title">Restaurant</h2>
          <div className="profile-card">
            <button className="profile-action-row" onClick={() => navigate(`/dashboard/merchant/menu`)}>
              <div className="profile-row-left">
                <Store size={18} />
                <span>Manage Menu</span>
              </div>
              <ChevronRight size={16} />
            </button>
            <button className="profile-action-row" onClick={() => navigate(`/dashboard/merchant/orders`)}>
              <div className="profile-row-left">
                <ShoppingBag size={18} />
                <span>View Orders</span>
              </div>
              <ChevronRight size={16} />
            </button>
          </div>
        </section>
      )}

      {role === 'customer' && (
        <section className="profile-section">
          <h2 className="profile-section-title">My Activity</h2>
          <div className="profile-card">
            <button className="profile-action-row" onClick={() => navigate(`/dashboard/customer/orders`)}>
              <div className="profile-row-left">
                <ShoppingBag size={18} />
                <span>Order History</span>
              </div>
              <ChevronRight size={16} />
            </button>
          </div>
        </section>
      )}

      {/* Preferences */}
      <section className="profile-section">
        <h2 className="profile-section-title">Preferences</h2>
        <div className="profile-card">
          <button className="profile-action-row" onClick={toggleTheme}>
            <div className="profile-row-left">
              {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              <span>{resolvedTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </div>
            <div className="theme-pill">
              <span className="theme-pill-label">{resolvedTheme === 'dark' ? 'Dark' : 'Light'}</span>
            </div>
          </button>
          <button className="profile-action-row" onClick={() => navigate(`/dashboard/${role}/notifications`)}>
            <div className="profile-row-left">
              <Bell size={18} />
              <span>Notifications</span>
            </div>
            <ChevronRight size={16} />
          </button>
          <button className="profile-action-row">
            <div className="profile-row-left">
              <Lock size={18} />
              <span>Change Password</span>
            </div>
            <ChevronRight size={16} />
          </button>
        </div>
      </section>

      {/* Support */}
      <section className="profile-section">
        <h2 className="profile-section-title">Support</h2>
        <div className="profile-card">
          <button className="profile-action-row" onClick={() => navigate('/about')}>
            <div className="profile-row-left">
              <HelpCircle size={18} />
              <span>About Us</span>
            </div>
            <ChevronRight size={16} />
          </button>
          <button className="profile-action-row" onClick={() => navigate('/legal/terms')}>
            <div className="profile-row-left">
              <FileText size={18} />
              <span>Terms & Policies</span>
            </div>
            <ChevronRight size={16} />
          </button>
        </div>
      </section>

      {/* Logout */}
      <div className="profile-logout-section">
        <Button 
          variant="outline" 
          fullWidth 
          size="lg" 
          onClick={handleLogout}
          leftIcon={<LogOut size={18} />}
        >
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export default ProfilePage;
