
import React, { useState, useEffect } from 'react';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Button } from '../../../../components/ui/Button/Button';
import { Check } from 'lucide-react';
import { updateProfile } from '../../../../services/user/user.service';
import { driverService } from '../../../../services/driver/driver.service';
import type { User as UserProfile, UpdateProfilePayload } from '../../../../types/user.types';
import { AddressSearch } from '../../../../components/ui/AddressSearch/AddressSearch';
import type { AddressResult } from '../../../../components/ui/AddressSearch/AddressSearch';
import './EditProfileModal.css';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  onSuccess: () => void;
}

export function EditProfileModal({ isOpen, onClose, userProfile, onSuccess }: EditProfileModalProps) {
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [driverLocation, setDriverLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationName, setLocationName] = useState<string>('');
  const [formData, setFormData] = useState<UpdateProfilePayload>({
    firstName: '',
    lastName: '',
    phoneNumber: ''
  });

  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        phoneNumber: userProfile.phoneNumber || ''
      });
      setDriverLocation(null);
      setLocationName('');
      
      // Load saved driver location if available
      if (userProfile.role === 'DRIVER') {
        const dProfile = userProfile as any;
        if (dProfile.currentLatitude && dProfile.currentLongitude) {
          const lat = parseFloat(dProfile.currentLatitude);
          const lng = parseFloat(dProfile.currentLongitude);
          setDriverLocation({ lat, lng });
          
          // Reverse geocode to show address string automatically
          const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;
          fetch(`https://api.mapbox.com/search/geocode/v6/reverse?longitude=${lng}&latitude=${lat}&access_token=${token}`)
            .then(res => res.json())
            .then(data => {
              if (data?.features?.length > 0) {
                setLocationName(data.features[0].properties.full_address || data.features[0].properties.name);
              } else {
                setLocationName(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
              }
            })
            .catch(() => {
              setLocationName(`Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`);
            });
        }
      }
    }
  }, [userProfile, isOpen]);

  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setDriverLocation({ lat: latitude, lng: longitude });
        
        try {
          const token = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;
          const res = await fetch(`https://api.mapbox.com/search/geocode/v6/reverse?longitude=${longitude}&latitude=${latitude}&access_token=${token}`);
          const data = await res.json();
          if (data?.features?.length > 0) {
            setLocationName(data.features[0].properties.full_address || data.features[0].properties.name);
          } else {
            setLocationName(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
          }
        } catch (err) {
          console.error("Failed to reverse geocode:", err);
          setLocationName(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
        } finally {
          setGettingLocation(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        alert("Unable to retrieve your location. Please check browser permissions.");
        setGettingLocation(false);
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setLoading(true);

    try {
      await updateProfile(userProfile.id, formData);
      if (userProfile.role === 'DRIVER' && driverLocation) {
        await driverService.updateLocation(userProfile.id, driverLocation.lat, driverLocation.lng);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Edit Profile"
    >
      <form className="edit-profile-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="firstName" className="form-label">First Name</label>
            <div className="input-with-icon">
              <input 
                id="firstName"
                type="text" 
                className="form-input-field" 
                placeholder="First Name"
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="lastName" className="form-label">Surname</label>
            <div className="input-with-icon">
              <input 
                id="lastName"
                type="text" 
                className="form-input-field" 
                placeholder="Surname"
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                required
              />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="phoneNumber" className="form-label">Phone Number</label>
          <div className="input-with-icon">
            <input 
              id="phoneNumber"
              type="tel" 
              className="form-input-field" 
              placeholder="e.g., 082 123 4567"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
              required
            />
          </div>
        </div>

        {userProfile?.role === 'DRIVER' && (
          <div className="form-group">
            <label className="form-label">Update Live Location</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Button
                type="button"
                variant="outline"
                onClick={handleGetLiveLocation}
                isLoading={gettingLocation}
              >
                Get Exact Live Location
              </Button>
              <div className="or-divider" style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-neutral-400)', fontWeight: 600 }}>
                OR SEARCH MANUALLY
              </div>
              <AddressSearch 
                onSelect={(res: AddressResult) => {
                  setDriverLocation({ lat: res.latitude, lng: res.longitude });
                  setLocationName(res.fullAddress);
                }}
                placeholder="Search via mapbox to update location..."
              />
            </div>
            {locationName && (
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'var(--color-success-600, #10b981)', fontWeight: 600 }}>
                Location acquired: {locationName}
              </p>
            )}
          </div>
        )}

        <div className="form-actions">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onClose} 
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={loading} leftIcon={<Check size={18} />}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
