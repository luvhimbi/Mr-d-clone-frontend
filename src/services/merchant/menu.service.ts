import { api } from '../api/api.client';
import type { Category, CategoryRequest, MenuItem, MenuItemRequest } from '../../types/menu.types';

export const menuService = {
  /**
   * Get full menu for a merchant
   */
  getMerchantMenu: async (merchantId: string): Promise<Category[]> => {
    return api.get<Category[]>(`/merchants/${merchantId}/menu`);
  },

  /**
   * Add a new category to a merchant
   */
  addCategory: async (merchantId: string, request: CategoryRequest): Promise<Category> => {
    return api.post<Category>(`/merchants/${merchantId}/categories`, request);
  },

  /**
   * Update an existing category
   */
  updateCategory: async (categoryId: string, request: CategoryRequest): Promise<Category> => {
    return api.put<Category>(`/merchants/categories/${categoryId}`, request);
  },

  /**
   * Delete a category
   */
  deleteCategory: async (categoryId: string): Promise<void> => {
    return api.delete<void>(`/merchants/categories/${categoryId}`);
  },

  /**
   * Add a new item to a category
   */
  addMenuItem: async (categoryId: string, request: MenuItemRequest): Promise<MenuItem> => {
    return api.post<MenuItem>(`/merchants/categories/${categoryId}/items`, request);
  },

  /**
   * Update an existing menu item
   */
  updateMenuItem: async (itemId: string, request: MenuItemRequest): Promise<MenuItem> => {
    return api.put<MenuItem>(`/merchants/items/${itemId}`, request);
  },

  /**
   * Delete a menu item
   */
  deleteMenuItem: async (itemId: string): Promise<void> => {
    return api.delete<void>(`/merchants/items/${itemId}`);
  },

  /**
   * Get all menu items across all merchants for global browsing
   */
  getAllMenuItems: async (search?: string): Promise<MenuItem[]> => {
    const url = search ? `/menu-items/search?query=${encodeURIComponent(search)}` : '/menu-items';
    return api.get<MenuItem[]>(url);
  },
};
