import { FileDB } from '../utils/fileHelpers';
import { Delivery } from '../../shared/types';
import { generateId } from '../utils/helpers';

export class DeliveryModel {
  private db: FileDB<Delivery>;

  constructor() {
    this.db = new FileDB<Delivery>('deliveries.json');
  }

  async findByUserId(userId: string): Promise<Delivery[]> {
    return this.db.findMany(delivery => delivery.userId === userId);
  }

  async findById(id: string): Promise<Delivery | null> {
    return this.db.findById(id);
  }

  async create(deliveryData: Omit<Delivery, 'id' | 'createdAt' | 'status'>): Promise<Delivery> {
    const newDelivery: Delivery = {
      ...deliveryData,
      id: generateId(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    return this.db.create(newDelivery);
  }

  async updateStatus(id: string, status: Delivery['status']): Promise<Delivery | null> {
    return this.db.update(id, { status });
  }
}