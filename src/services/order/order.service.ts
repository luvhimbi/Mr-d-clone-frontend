import { api } from '../api/api.client';

export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY_FOR_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface OrderItemResponse {
  itemName: string;
  imageUrl?: string;
  quantity: number;
  priceAtOrder: number;
}

export interface OrderResponse {
  id: string;
  merchantName: string;
  deliveryAddress: string;
  totalPrice: number;
  deliveryFee: number;
  serviceFee: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemResponse[];
}

export interface OrderRequest {
  addressId: string;
}

export const orderService = {
  /**
   * Place an order from the current cart
   */
  checkout: async (request: OrderRequest): Promise<OrderResponse> => {
    return api.post<OrderResponse>('/orders/checkout', request);
  },

  /**
   * Get current user's order history
   */
  getOrderHistory: async (): Promise<OrderResponse[]> => {
    return api.get<OrderResponse[]>('/orders/history');
  },

  /**
   * Get a single order by ID
   */
  getOrder: async (orderId: string): Promise<OrderResponse> => {
    return api.get<OrderResponse>(`/orders/${orderId}`);
  },

  /**
   * Get orders for the authenticated merchant
   */
  getMerchantOrders: async (): Promise<OrderResponse[]> => {
    return api.get<OrderResponse[]>('/orders/merchant');
  },

  /**
   * Update order status (for merchants)
   */
  updateOrderStatus: async (orderId: string, status: OrderStatus): Promise<OrderResponse> => {
    return api.patch<OrderResponse>(`/orders/${orderId}/status?status=${status}`);
  },

  /**
   * Cancel an order (for customers, only if PENDING)
   */
  cancelOrder: async (orderId: string): Promise<OrderResponse> => {
    return api.patch<OrderResponse>(`/orders/${orderId}/cancel`);
  },

  /**
   * Get orders available for pickup (for drivers)
   */
  getAvailableOrders: async (): Promise<OrderResponse[]> => {
    return api.get<OrderResponse[]>('/drivers/orders/available');
  },

  /**
   * Accept an order (for drivers)
   */
  acceptOrder: async (orderId: string): Promise<OrderResponse> => {
    return api.post<OrderResponse>(`/drivers/orders/${orderId}/accept`);
  },

  /**
   * Decline an order (for drivers)
   */
  declineOrder: async (orderId: string): Promise<void> => {
    return api.post<void>(`/drivers/orders/${orderId}/decline`);
  },

  /**
   * Update delivery status (for drivers)
   */
  updateDeliveryStatus: async (orderId: string, status: OrderStatus): Promise<OrderResponse> => {
    return api.patch<OrderResponse>(`/drivers/orders/${orderId}/status?status=${status}`);
  },

  /**
   * Get driver's assigned orders
   */
  getDriverOrders: async (): Promise<OrderResponse[]> => {
    return api.get<OrderResponse[]>('/drivers/orders');
  },
};
