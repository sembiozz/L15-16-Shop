import { FileDB } from '../utils/fileHelpers';
import { Cart, CartItem } from '../../shared/types';
import { generateId } from '../utils/helpers';

export class CartModel {
  private db: FileDB<Cart>;

  constructor() {
    this.db = new FileDB<Cart>('carts.json');
  }

  async findByUserId(userId: string): Promise<Cart | null> {
    return this.db.findOne(cart => cart.userId === userId);
  }

  async getOrCreateCart(userId: string): Promise<Cart> {
    let cart = await this.findByUserId(userId);
    
    if (!cart) {
      cart = {
        id: generateId(),
        userId,
        items: [],
        updatedAt: new Date().toISOString()
      };
      await this.db.create(cart);
    }
    
    return cart;
  }

  async addItem(userId: string, productId: string, quantity: number): Promise<Cart> {
    const cart = await this.getOrCreateCart(userId);
    
    const existingItem = cart.items.find(item => item.productId === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.addedAt = new Date().toISOString();
    } else {
      cart.items.push({
        productId,
        quantity,
        addedAt: new Date().toISOString()
      });
    }
    
    cart.updatedAt = new Date().toISOString();
    await this.db.update(cart.id, cart);
    
    return cart;
  }

  async updateItem(userId: string, productId: string, quantity: number): Promise<Cart | null> {
    const cart = await this.findByUserId(userId);
    if (!cart) return null;
    
    const item = cart.items.find(item => item.productId === productId);
    if (!item) return null;
    
    if (quantity <= 0) {
      cart.items = cart.items.filter(item => item.productId !== productId);
    } else {
      item.quantity = quantity;
      item.addedAt = new Date().toISOString();
    }
    
    cart.updatedAt = new Date().toISOString();
    await this.db.update(cart.id, cart);
    
    return cart;
  }

  async removeItem(userId: string, productId: string): Promise<Cart | null> {
    const cart = await this.findByUserId(userId);
    if (!cart) return null;
    
    cart.items = cart.items.filter(item => item.productId !== productId);
    cart.updatedAt = new Date().toISOString();
    await this.db.update(cart.id, cart);
    
    return cart;
  }

  async clearCart(userId: string): Promise<Cart | null> {
    const cart = await this.findByUserId(userId);
    if (!cart) return null;
    
    cart.items = [];
    cart.updatedAt = new Date().toISOString();
    await this.db.update(cart.id, cart);
    
    return cart;
  }
}