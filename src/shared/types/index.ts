export interface User {
  id: string;
  name: string;
  email: string;
  login: string;
  phone: string;
  password: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
  imageUrl?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: string;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  updatedAt: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Delivery {
  id: string;
  userId: string;
  cartId: string;
  address: DeliveryAddress;
  phone: string;
  email: string;
  paymentMethod: 'card' | 'cash' | 'online';
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
  captcha?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  login: string;
  phone: string;
  password: string;
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  inStock?: boolean;
  sortBy?: 'price' | 'name';
  sortOrder?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
}