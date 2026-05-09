import React, { useState, useEffect } from 'react';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Button } from '../../../../components/ui/Button/Button';
import { Check } from 'lucide-react';
import { updateProfile } from '../../../../services/user/user.service';
import type { Merchant as MerchantProfile, UpdateProfilePayload } from '../../../../types/user.types';

interface StoreSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  merchantProfile: MerchantProfile | null;
  onSuccess: () => void;
}

export function StoreSettingsModal({ isOpen, onClose, merchantProfile, onSuccess }: StoreSettingsModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<UpdateProfilePayload>({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    restaurantName: '',
    description: '',
    address: '',
    openingTime: '',
    closingTime: ''
  });

  useEffect(() => {
    if (merchantProfile) {
      setFormData({
        firstName: merchantProfile.firstName || '',
        lastName: merchantProfile.lastName || '',
        phoneNumber: merchantProfile.phoneNumber || '',
        restaurantName: merchantProfile.restaurantName || '',
        description: merchantProfile.description || '',
        address: merchantProfile.address || '',
        openingTime: merchantProfile.openingTime || '',
        closingTime: merchantProfile.closingTime || ''
      });
    }
  }, [merchantProfile, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantProfile) return;
    setLoading(true);

    try {
      await updateProfile(merchantProfile.id, formData);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to update store settings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Store Settings"
    >
      <form className="edit-profile-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="restaurantName" className="form-label">Restaurant Name</label>
          <div className="input-with-icon">
            <input 
              id="restaurantName"
              type="text" 
              className="form-input-field" 
              placeholder="Restaurant Name"
              value={formData.restaurantName}
              onChange={(e) => setFormData({...formData, restaurantName: e.target.value})}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">Store Description</label>
          <div className="input-with-icon">
            <textarea 
              id="description"
              className="form-input-field" 
              style={{ minHeight: '100px', paddingTop: '10px', resize: 'none' }}
              placeholder="Tell customers about your restaurant..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="address" className="form-label">Physical Address</label>
          <div className="input-with-icon">
            <input 
              id="address"
              type="text" 
              className="form-input-field" 
              placeholder="Street, Suburb, City"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label htmlFor="openingTime" className="form-label">Opening Time</label>
            <input 
              id="openingTime"
              type="time" 
              className="form-input-field" 
              value={formData.openingTime || ''}
              onChange={(e) => setFormData({...formData, openingTime: e.target.value})}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="closingTime" className="form-label">Closing Time</label>
            <input 
              id="closingTime"
              type="time" 
              className="form-input-field" 
              value={formData.closingTime || ''}
              onChange={(e) => setFormData({...formData, closingTime: e.target.value})}
              required
            />
          </div>
        </div>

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
