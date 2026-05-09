import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Star, Clock, Info } from 'lucide-react';
import { merchantService } from '../../../../services/merchant/merchant.service';
import { reviewService } from '../../../../services/review/review.service';
import type { ReviewResponse } from '../../../../services/review/review.service';
import type { Merchant } from '../../../../types/user.types';
import { isMerchantOpen, formatTime } from '../../../../utils/merchant.utils';
import { systemService, type PlatformStatus } from '../../../../services/system/system.service';
// We'll reuse Product details styles a bit or dashboard home styles
import '../DashboardHome.css';

export function MerchantDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus>({ isOpen: true, openHour: 6, closeHour: 22 });

  useEffect(() => {
    if (!id) return;
    const fetchDetails = async () => {
      try {
        const merchantData = await merchantService.getMerchantById(id);

        let reviewsData: ReviewResponse[] = [];
        try {
          reviewsData = await reviewService.getMerchantReviews(id);
        } catch (e) {
          console.error('Failed to load reviews:', e);
        }

        setMerchant(merchantData);
        setReviews(reviewsData || []);
      } catch (err) {
        console.error('Failed to load merchant:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
    systemService.getPlatformStatus().then(setPlatformStatus).catch(console.error);
  }, [id]);

  if (loading) {
    return (
      <div className="dash-loading" style={{ height: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Loading restaurant...</p>
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="dash-empty-state" style={{ marginTop: '4rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Restaurant not found</h2>
        <button onClick={() => navigate('/dashboard/customer')} style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: 'var(--color-primary-600)', color: 'white', borderRadius: '8px' }}>Go Back</button>
      </div>
    );
  }

  const isOpen = isMerchantOpen(merchant.openingTime, merchant.closingTime);

  return (
    <div className="merchant-details-page animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <button
        onClick={() => navigate('/dashboard/customer')}
        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-neutral-600)', marginBottom: '1.5rem', fontSize: '0.875rem', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <ChevronLeft size={18} /> Back to discover
      </button>

      <div style={{ background: 'var(--color-neutral-0)', border: '1px solid var(--color-neutral-200)', borderRadius: '24px', padding: '2rem', marginBottom: '2.5rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start', position: 'relative' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '16px', background: 'var(--color-primary-50)', color: 'var(--color-primary-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800 }}>
          {merchant.restaurantName.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-neutral-900)', margin: 0 }}>{merchant.restaurantName}</h1>
            <span style={{
              padding: '6px 12px',
              borderRadius: '100px',
              fontSize: '0.75rem',
              fontWeight: 800,
              background: !platformStatus.isOpen || !isOpen ? 'var(--color-error-50)' : 'var(--color-success-50)',
              color: !platformStatus.isOpen || !isOpen ? 'var(--color-error-600)' : 'var(--color-success-600)',
              border: `1px solid ${!platformStatus.isOpen || !isOpen ? 'var(--color-error-200)' : 'var(--color-success-200)'}`
            }}>
              {!platformStatus.isOpen ? 'PLATFORM CLOSED' : isOpen ? 'OPEN NOW' : 'CLOSED'}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', color: 'var(--color-neutral-500)', fontSize: '0.875rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '4px 10px', background: 'var(--color-neutral-50)', borderRadius: '100px' }}>
              <Star size={14} fill="currentColor" color="var(--color-primary-500)" /> {merchant.rating?.toFixed(1) || 'NEW'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Clock size={14} /> {formatTime(merchant.openingTime)} - {formatTime(merchant.closingTime)}
            </span>
            {merchant.address && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Info size={14} /> {merchant.address}
              </span>
            )}
          </div>
          {merchant.description && (
            <p style={{ marginTop: '1rem', color: 'var(--color-neutral-600)', lineHeight: 1.5 }}>
              {merchant.description}
            </p>
          )}
        </div>
      </div>

      {/* REVIEWS SECTION */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-neutral-900)', marginBottom: '1.5rem', marginTop: '3rem' }}>Customer Reviews</h2>

      {reviews.length === 0 ? (
        <div style={{ padding: '2.5rem 1.5rem', background: 'var(--color-neutral-50)', borderRadius: '16px', border: '1px solid var(--color-neutral-200)', textAlign: 'center' }}>
          <Star size={32} style={{ color: 'var(--color-neutral-300)', marginBottom: '0.75rem' }} />
          <p style={{ color: 'var(--color-neutral-500)', fontSize: '0.95rem', fontWeight: 500, margin: 0 }}>No reviews yet</p>
          <p style={{ color: 'var(--color-neutral-400)', fontSize: '0.8rem', marginTop: '0.35rem' }}>Be the first to order and leave a review.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {reviews.map(review => (
            <div key={review.id} style={{ background: 'var(--color-neutral-50)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--color-neutral-200)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--color-neutral-900)' }}>{review.userName || 'Customer'}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-neutral-400)' }}>
                  {new Date(review.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.125rem', color: 'var(--color-primary-500)', marginBottom: '0.75rem' }}>
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} color={i >= review.rating ? 'var(--color-neutral-300)' : 'currentColor'} />
                ))}
              </div>
              <p style={{ color: 'var(--color-neutral-600)', fontSize: '0.9rem', lineHeight: 1.5 }}>"{review.comment}"</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
