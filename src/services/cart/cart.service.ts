import { api } from '../api/api.client';

export interface CartItemSummary {
  id: string;
  menuItemId: string;
  itemName: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface CartResponse {
  id: string;
  merchantId?: string;
  merchantName?: string;
  items: CartItemSummary[];
  totalPrice: number;
}

export interface CartItemRequest {
  menuItemId: string;
  quantity: number;
}

export const cartService = {
  /**
   * Get the current user's cart
   */
  getCart: async (): Promise<CartResponse> => {
    return api.get<CartResponse>('/cart');
  },

  /**
   * Add an item to the cart
   */
  addItem: async (request: CartItemRequest): Promise<CartResponse> => {
    return api.post<CartResponse>('/cart/add', request);
  },

  /**
   * Remove an item from the cart
   */
  removeItem: async (cartItemId: string): Promise<CartResponse> => {
    return api.delete<CartResponse>(`/cart/items/${cartItemId}`);
  },

  /**
   * Update quantity of an item in the cart
   */
  updateQuantity: async (cartItemId: string, quantity: number): Promise<CartResponse> => {
    return api.put<CartResponse>(`/cart/items/${cartItemId}?quantity=${quantity}`);
  },

  /**
   * Clear the entire cart
   */
  clearCart: async (): Promise<void> => {
    return api.delete<void>('/cart/clear');
  },
};
