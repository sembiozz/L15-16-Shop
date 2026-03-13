import { FileDB } from '../utils/fileHelpers';
import { User } from '../../shared/types';
import { generateId } from '../utils/helpers';

export class UserModel {
  private db: FileDB<User>;

  constructor() {
    this.db = new FileDB<User>('users.json');
  }

  async findAll(): Promise<User[]> {
    return this.db.read();
  }

  async findById(id: string): Promise<User | null> {
    return this.db.findById(id);
  }

  async findByLogin(login: string): Promise<User | null> {
    return this.db.findOne(user => user.login === login);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.db.findOne(user => user.email === email);
  }

  async create(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const newUser: User = {
      ...userData,
      id: generateId(),
      createdAt: new Date().toISOString()
    };
    
    return this.db.create(newUser);
  }

  async update(id: string, updates: Partial<User>): Promise<User | null> {
    return this.db.update(id, updates);
  }
}