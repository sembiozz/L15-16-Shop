const API_BASE = '/api';

// Типы для ответов (скопированы из shared/types)
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
  imageUrl?: string;
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  login: string;
  phone: string;
  createdAt: string;
}

interface CartItem {
  productId: string;
  quantity: number;
  addedAt: string;
  product?: Product;
}

interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  updatedAt: string;
}

interface Delivery {
  id: string;
  userId: string;
  cartId: string;
  address: any;
  phone: string;
  email: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

class ApiService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    console.log(`📡 Запрос: ${url}`);
    
    try {
      const response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Ответ не JSON:', text.substring(0, 200));
        throw new Error('Сервер вернул неверный формат данных');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Ошибка ${response.status}`);
      }

      return data.data;
    } catch (error) {
      console.error('❌ Ошибка запроса:', error);
      throw error;
    }
  }

  async register(userData: any): Promise<User> {
    return this.request('/users/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: { login: string; password: string }): Promise<User> {
    return this.request('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async logout(): Promise<void> {
    return this.request('/users/logout', { method: 'POST' });
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      return await this.request('/users/me');
    } catch {
      return null;
    }
  }

  async getProducts(params?: any): Promise<Product[]> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.inStock !== undefined) queryParams.append('inStock', String(params.inStock));
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    if (params?.minPrice) queryParams.append('minPrice', String(params.minPrice));
    if (params?.maxPrice) queryParams.append('maxPrice', String(params.maxPrice));

    return this.request(`/products?${queryParams.toString()}`);
  }

  async getCategories(): Promise<string[]> {
    return this.request('/products/categories');
  }

  async getCart(): Promise<Cart> {
    return this.request('/cart');
  }

  async addToCart(productId: string, quantity: number): Promise<Cart> {
  return this.request('/cart/add', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

  async updateCartItem(productId: string, quantity: number): Promise<Cart> {
    return this.request('/cart/update', {
      method: 'PUT',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  async removeFromCart(productId: string): Promise<Cart> {
    return this.request(`/cart/remove/${productId}`, {
      method: 'DELETE',
    });
  }

  // ===== Доставка =====
  async createDelivery(deliveryData: any): Promise<Delivery> {
    return this.request('/delivery', {
      method: 'POST',
      body: JSON.stringify(deliveryData),
    });
  }

  async getUserDeliveries(): Promise<Delivery[]> {
    return this.request('/delivery');
  }
}

export const apiService = new ApiService();