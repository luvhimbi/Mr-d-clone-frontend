import React, { useState } from 'react';
import { Star, X, MessageSquare, Send } from 'lucide-react';
import { reviewService } from '../../../../../services/review/review.service';
import Swal from 'sweetalert2';
import './ReviewModal.css';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  merchantName: string;
  onSuccess: () => void;
}

export function ReviewModal({ isOpen, onClose, orderId, merchantName, onSuccess }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      Swal.fire('Wait', 'Please select a star rating.', 'warning');
      return;
    }

    try {
      setSubmitting(true);
      await reviewService.submitReview({
        orderId,
        rating,
        comment
      });
      
      Swal.fire({
        title: 'Thank You!',
        text: 'Your review helps the community.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
      
      onSuccess();
      onClose();
    } catch (err: any) {
      Swal.fire('Error', err.message || 'Failed to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="review-modal animate-scale-in" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <header className="review-modal-header">
          <div className="review-icon-circle">
            <Star size={24} fill="var(--color-primary-500)" color="var(--color-primary-500)" />
          </div>
          <h2>Rate your experience</h2>
          <p>How was your meal from <strong>{merchantName}</strong>?</p>
        </header>

        <form onSubmit={handleSubmit} className="review-form">
          <div className="star-rating-group">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`star-btn ${(hover || rating) >= star ? 'active' : ''}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
              >
                <Star size={32} fill={(hover || rating) >= star ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>

          <div className="comment-group">
            <label htmlFor="review-comment">
              <MessageSquare size={16} />
              Share your thoughts
            </label>
            <textarea
              id="review-comment"
              placeholder="What did you like? Anything we can improve?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
          </div>

          <button 
            type="submit" 
            className="submit-review-btn"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Send Review'}
            {!submitting && <Send size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}
