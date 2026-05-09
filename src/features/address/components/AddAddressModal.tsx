
import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal/Modal';
import { Button } from '../../../components/ui/Button/Button';
import { MapPin, Check } from 'lucide-react';
import { addressService } from '../../../services/address/address.service';
import type { AddressRequest, Address } from '../../../services/address/address.service';
import { AddressSearch } from '../../../components/ui/AddressSearch/AddressSearch';
import type { AddressResult } from '../../../components/ui/AddressSearch/AddressSearch';
import './AddAddressModal.css';

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: AddressResult | null;
  editData?: Address; // Added for editing existing addresses
  onSuccess: () => void;
}

export function AddAddressModal({ isOpen, onClose, initialData, editData, onSuccess }: AddAddressModalProps) {
  const [loading, setLoading] = useState(false);
  const [localAddress, setLocalAddress] = useState<AddressResult | null>(null);
  const [formData, setFormData] = useState({
    buildingName: editData?.buildingName || '',
    unitNumber: editData?.unitNumber || '',
    deliveryInstructions: editData?.deliveryInstructions || '',
    isDefault: editData?.default ?? true
  });

  // Keep state in sync if editData or initialData changes
  React.useEffect(() => {
    if (editData) {
      setFormData({
        buildingName: editData.buildingName || '',
        unitNumber: editData.unitNumber || '',
        deliveryInstructions: editData.deliveryInstructions || '',
        isDefault: editData.default
      });
      setLocalAddress(null); // Clear local if we have editData
    } else if (initialData) {
      setLocalAddress(initialData);
    } else {
      setLocalAddress(null);
    }
  }, [editData, initialData, isOpen]);

  const activeAddress = editData ? {
    streetAddress: editData.streetAddress,
    suburb: editData.suburb,
    city: editData.city,
    postalCode: editData.postalCode,
    latitude: editData.latitude,
    longitude: editData.longitude
  } : localAddress ? {
    streetAddress: localAddress.fullAddress,
    suburb: localAddress.suburb,
    city: localAddress.city,
    postalCode: localAddress.postalCode,
    latitude: localAddress.latitude,
    longitude: localAddress.longitude
  } : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAddress) return;
    setLoading(true);

    try {
      const request: AddressRequest = {
        streetAddress: activeAddress.streetAddress,
        suburb: activeAddress.suburb,
        city: activeAddress.city,
        postalCode: activeAddress.postalCode,
        latitude: activeAddress.latitude,
        longitude: activeAddress.longitude,
        buildingName: formData.buildingName,
        unitNumber: formData.unitNumber,
        deliveryInstructions: formData.deliveryInstructions,
        isDefault: formData.isDefault
      };

      await addressService.addAddress(request);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to save address:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSelect = (result: AddressResult) => {
    setLocalAddress(result);
  };

  const isSearchMode = !activeAddress;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={isSearchMode ? "Search New Address" : "Address Details"}
    >
      {isSearchMode ? (
        <div className="modal-search-wrapper">
          <p className="search-instruction">Enter your street address to find your location.</p>
          <AddressSearch onSelect={handleAddressSelect} />
          <div className="search-cancel-btn">
            <Button variant="outline" fullWidth onClick={onClose} style={{ marginTop: 'var(--space-8)' }}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <form className="add-address-form" onSubmit={handleSubmit}>
          <div className="address-preview">
            <div className="address-preview-icon">
              <MapPin size={24} />
            </div>
            <div className="address-preview-text">
              <p className="address-preview-street">{activeAddress.streetAddress}</p>
              <p className="address-preview-city">
                {activeAddress.suburb}, {activeAddress.city} {activeAddress.postalCode}
              </p>
              {!editData && (
                <button 
                  type="button" 
                  className="change-search-btn"
                  onClick={() => setLocalAddress(null)}
                >
                  Change
                </button>
              )}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="buildingName" className="form-label">Building Name (Optional)</label>
              <div className="input-group">
                <input 
                  id="buildingName"
                  type="text" 
                  className="form-input-field" 
                  placeholder="e.g., Green Valley Apartments"
                  value={formData.buildingName}
                  onChange={(e) => setFormData({...formData, buildingName: e.target.value})}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="unitNumber" className="form-label">Unit / Apartment No.</label>
              <div className="input-group">
                <input 
                  id="unitNumber"
                  type="text" 
                  className="form-input-field" 
                  placeholder="e.g., Apt 4B"
                  value={formData.unitNumber}
                  onChange={(e) => setFormData({...formData, unitNumber: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="instructions" className="form-label">Delivery Instructions (Optional)</label>
            <div className="input-group">
              <textarea 
                id="instructions"
                className="form-textarea-field" 
                placeholder="e.g., Gate code 1234, leave at front desk..."
                rows={3}
                value={formData.deliveryInstructions}
                onChange={(e) => setFormData({...formData, deliveryInstructions: e.target.value})}
              />
            </div>
          </div>

          <div className="form-checkbox-group">
            <label className="checkbox-container">
              <input 
                type="checkbox" 
                checked={formData.isDefault}
                onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
              />
              <span className="checkmark">
                <Check size={14} />
              </span>
              <span className="checkbox-label">Set as default delivery address</span>
            </label>
          </div>

          <div className="form-actions">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => editData ? onClose() : setLocalAddress(null)} 
              disabled={loading}
            >
              {editData ? 'Cancel' : 'Back'}
            </Button>
            <Button type="submit" variant="primary" isLoading={loading}>
              Save Address
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
