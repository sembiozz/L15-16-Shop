import fs from 'fs/promises';
import path from 'path';

export class FileDB<T> {
  private filePath: string;

  constructor(filename: string) {
    this.filePath = path.join(__dirname, '../../../data', filename);
  }

  async read(): Promise<T[]> {
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(data) as T[];
    } catch (error) {
      await this.write([]);
      return [];
    }
  }

  async write(data: T[]): Promise<void> {
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  async findById(id: string): Promise<T | null> {
    const items = await this.read();
    return (items as any[]).find(item => item.id === id) || null;
  }

  async findOne(predicate: (item: T) => boolean): Promise<T | null> {
    const items = await this.read();
    return items.find(predicate) || null;
  }

  async findMany(predicate: (item: T) => boolean): Promise<T[]> {
    const items = await this.read();
    return items.filter(predicate);
  }

  async create(item: T): Promise<T> {
    const items = await this.read();
    items.push(item);
    await this.write(items);
    return item;
  }

  async update(id: string, updates: Partial<T>): Promise<T | null> {
    const items = await this.read();
    const index = (items as any[]).findIndex(item => item.id === id);
    if (index === -1) return null;
    
    items[index] = { ...items[index], ...updates };
    await this.write(items);
    return items[index];
  }

  async delete(id: string): Promise<boolean> {
    const items = await this.read();
    const filtered = (items as any[]).filter(item => item.id !== id);
    if (filtered.length === items.length) return false;
    
    await this.write(filtered);
    return true;
  }

  async deleteMany(predicate: (item: T) => boolean): Promise<number> {
    const items = await this.read();
    const toDelete = items.filter(predicate);
    const filtered = items.filter(item => !predicate(item));
    
    await this.write(filtered);
    return toDelete.length;
  }
}