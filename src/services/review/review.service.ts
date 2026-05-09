import { api } from '../api/api.client';

export interface ReviewRequest {
  orderId: string;
  rating: number;
  comment: string;
}

export interface ReviewResponse {
  id: string;
  userId?: string;
  userName?: string;
  orderId?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export const reviewService = {
  /**
   * Submit a review for a delivered order
   */
  submitReview: async (request: ReviewRequest): Promise<ReviewResponse> => {
    return api.post<ReviewResponse>('/reviews', request);
  },

  /**
   * Get all reviews for a specific merchant
   */
  getMerchantReviews: async (merchantId: string): Promise<ReviewResponse[]> => {
    return api.get<ReviewResponse[]>(`/merchants/${merchantId}/reviews`);
  }
};
