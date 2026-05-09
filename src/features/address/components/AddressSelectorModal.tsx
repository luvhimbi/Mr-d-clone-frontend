import React from 'react';
import { Modal } from '../../../components/ui/Modal/Modal';
import { Button } from '../../../components/ui/Button/Button';
import { MapPin, Check, Trash2, Navigation, Search } from 'lucide-react';
import type { Address } from '../../../services/address/address.service';
import { addressService } from '../../../services/address/address.service';

interface AddressSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  addresses: Address[];
  onSelect: (address: Address) => void;
  onAddNew: () => void;
  onGeolocate: () => void;
  isLoading?: boolean;
  onRefresh: () => void;
}

export function AddressSelectorModal({ 
  isOpen, 
  onClose, 
  addresses, 
  onSelect, 
  onAddNew,
  onGeolocate,
  isLoading = false,
  onRefresh
}: AddressSelectorModalProps) {
  
  // handleSetDefault not used

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await addressService.deleteAddress(id);
      onRefresh();
    } catch (error) {
      console.error('Failed to delete address:', error);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Select Delivery Address">
      <div className="selector-modal-content">
        <div className="address-list">
          {addresses.map((addr) => (
            <div 
              key={addr.id} 
              className={`address-item ${addr.default ? 'active' : ''}`}
              onClick={() => {
                onSelect(addr);
                onClose();
              }}
            >
              <div className="address-item-icon">
                <MapPin size={20} />
              </div>
              <div className="address-item-details">
                <div className="address-item-header">
                  <p className="address-item-street">{addr.streetAddress}</p>
                  {addr.default && <div className="active-check"><Check size={12} /></div>}
                </div>
                <p className="address-item-sub">
                  {addr.unitNumber && `${addr.unitNumber}, `}
                  {addr.buildingName && `${addr.buildingName}, `}
                  {addr.suburb}, {addr.city}
                </p>
              </div>
              <div className="address-item-actions">
                <button 
                  className="address-delete-btn" 
                  onClick={(e) => handleDelete(e, addr.id)}
                  title="Remove address"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="selector-footer">
          <Button 
            variant="primary" 
            fullWidth 
            onClick={onGeolocate}
            isLoading={isLoading}
            leftIcon={<Navigation size={18} />}
          >
            Use Current Location
          </Button>
          
          <Button 
            variant="outline" 
            fullWidth 
            onClick={onAddNew} 
            leftIcon={<Search size={18} />}
            style={{ marginTop: 'var(--space-3)' }}
          >
            Search New Address
          </Button>
        </div>
      </div>
      <style>{`
        .address-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          margin-bottom: var(--space-6);
        }
        .address-item {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-4);
          background-color: var(--color-neutral-0);
          border: 1.5px solid var(--color-neutral-200);
          border-radius: var(--radius-xl);
          cursor: pointer;
          transition: all var(--duration-fast) var(--ease-out);
          position: relative;
        }
        .address-item:hover {
          border-color: var(--color-primary-300);
          background-color: var(--color-neutral-50);
        }
        .address-item.active {
          border-color: var(--color-primary-500);
          background-color: var(--color-primary-50);
        }
        .address-item-icon {
          width: 40px;
          height: 40px;
          background-color: var(--color-neutral-100);
          color: var(--color-neutral-500);
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .address-item.active .address-item-icon {
          background-color: var(--color-primary-500);
          color: white;
        }
        .address-item-details {
          flex: 1;
          min-width: 0;
        }
        .address-item-header {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .address-item-street {
          font-weight: var(--font-weight-bold);
          color: var(--color-neutral-900);
          margin: 0;
          font-size: var(--font-size-sm);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .active-check {
          background-color: var(--color-primary-500);
          color: white;
          width: 18px;
          height: 18px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .address-item-sub {
          font-size: var(--font-size-xs);
          color: var(--color-neutral-500);
          margin: var(--space-1) 0 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .address-item-actions {
          opacity: 0;
          transition: opacity var(--duration-fast) var(--ease-out);
        }
        .address-item:hover .address-item-actions {
          opacity: 1;
        }
        .address-delete-btn {
          background: none;
          border: none;
          color: var(--color-neutral-400);
          cursor: pointer;
          padding: var(--space-2);
          border-radius: var(--radius-md);
        }
        .address-delete-btn:hover {
          background-color: var(--color-error-50);
          color: var(--color-error-500);
        }
        .selector-footer {
          padding-top: var(--space-4);
          border-top: 1px solid var(--color-neutral-150);
        }
      `}</style>
    </Modal>
  );
}
