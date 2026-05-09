export interface Category {
  id: string;
  name: string;
  menuItems: MenuItem[];
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isAvailable: boolean;
  merchantId?: string;
  merchantName?: string;
  category?: string;
}

export interface CategoryRequest {
  name: string;
}

export interface MenuItemRequest {
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
}
