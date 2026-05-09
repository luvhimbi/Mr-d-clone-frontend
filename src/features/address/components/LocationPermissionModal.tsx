import { Modal } from '../../../components/ui/Modal/Modal';
import { Button } from '../../../components/ui/Button/Button';
import { Navigation, ShieldCheck } from 'lucide-react';

interface LocationPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAllow: () => void;
}

export function LocationPermissionModal({ isOpen, onClose, onAllow }: LocationPermissionModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Location Access">
      <div className="permission-modal-content">
        <div className="permission-icon-wrapper">
          <Navigation size={48} className="permission-icon" />
        </div>
        <h3 className="permission-title">Find your address automatically?</h3>
        <p className="permission-desc">
          We use your location to find the closest delivery points and restaurants for a faster, 
          more "factual" experience.
        </p>
        <div className="permission-features">
          <div className="permission-feature">
            <ShieldCheck size={18} />
            <span>Privacy first - we only use this when you search.</span>
          </div>
        </div>
        <div className="permission-actions">
          <Button variant="outline" fullWidth onClick={onClose}>
            Not Now
          </Button>
          <Button variant="primary" fullWidth onClick={() => {
            onAllow();
            onClose();
          }}>
            Allow Access
          </Button>
        </div>
      </div>
      <style>{`
        .permission-modal-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: var(--space-4) 0;
        }
        .permission-icon-wrapper {
          width: 80px;
          height: 80px;
          background-color: var(--color-primary-50);
          color: var(--color-primary-500);
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: var(--space-6);
        }
        .permission-title {
          font-family: var(--font-family-display);
          font-size: var(--font-size-xl);
          font-weight: var(--font-weight-bold);
          color: var(--color-neutral-900);
          margin-bottom: var(--space-3);
        }
        .permission-desc {
          font-size: var(--font-size-sm);
          color: var(--color-neutral-500);
          line-height: 1.6;
          margin-bottom: var(--space-6);
        }
        .permission-features {
          width: 100%;
          background-color: var(--color-neutral-50);
          padding: var(--space-4);
          border-radius: var(--radius-xl);
          margin-bottom: var(--space-8);
        }
        .permission-feature {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          font-size: var(--font-size-xs);
          color: var(--color-neutral-600);
          font-weight: var(--font-weight-medium);
        }
        .permission-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-3);
          width: 100%;
        }
      `}</style>
    </Modal>
  );
}
