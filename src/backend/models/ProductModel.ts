import { FileDB } from '../utils/fileHelpers';
import { Product, ProductQueryParams } from '../../shared/types';
import { generateId } from '../utils/helpers';

export class ProductModel {
  getAllProducts() {
    throw new Error('Method not implemented.');
  }
  private db: FileDB<Product>;

  constructor() {
    this.db = new FileDB<Product>('products.json');
  }

  async findAll(): Promise<Product[]> {
    return this.db.read();
  }

  async findById(id: string): Promise<Product | null> {
    return this.db.findById(id);
  }

  async findWithFilters(params: ProductQueryParams): Promise<Product[]> {
    let products = await this.db.read();

    // Поиск по имени/описанию
    if (params.search) {
      const searchLower = params.search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }

    // Фильтр по категории
    if (params.category) {
      products = products.filter(p => p.category === params.category);
    }

    // Фильтр по наличию
    if (params.inStock !== undefined) {
      products = products.filter(p => p.inStock === params.inStock);
    }

    // Фильтр по цене
    if (params.minPrice !== undefined) {
      products = products.filter(p => p.price >= params.minPrice!);
    }
    if (params.maxPrice !== undefined) {
      products = products.filter(p => p.price <= params.maxPrice!);
    }

    // Сортировка
    if (params.sortBy) {
      products.sort((a, b) => {
        let comparison = 0;
        if (params.sortBy === 'price') {
          comparison = a.price - b.price;
        } else if (params.sortBy === 'name') {
          comparison = a.name.localeCompare(b.name);
        }
        
        return params.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    return products;
  }

  async create(productData: Omit<Product, 'id' | 'createdAt'>): Promise<Product> {
    const newProduct: Product = {
      ...productData,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    
    return this.db.create(newProduct);
  }

  async update(id: string, updates: Partial<Product>): Promise<Product | null> {
    return this.db.update(id, updates);
  }

  async delete(id: string): Promise<boolean> {
    return this.db.delete(id);
  }
}