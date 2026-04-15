import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import type { IUser } from '../shared/interfaces/user.interface';
import { IUsersRepository } from './users.repository';

@Injectable()
export class UsersInMemoryRepository implements IUsersRepository {
  private readonly logger = new Logger(UsersInMemoryRepository.name);
  private readonly store = new Map<string, IUser>();

  async create(data: {
    email: string;
    passwordHash: string;
    fullName?: string;
    role: string;
  }): Promise<IUser> {
    const user: IUser = {
      id: crypto.randomUUID(),
      email: data.email,
      fullName: data.fullName,
      passwordHash: data.passwordHash,
      role: data.role as IUser['role'],
      createdAt: new Date(),
    };
    this.store.set(user.id, user);
    this.logger.log(`User created in-memory: ${user.email}`);
    return user;
  }

  async findById(id: string): Promise<IUser | null> {
    return this.store.get(id) ?? null;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    for (const user of this.store.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }

  async update(id: string, data: Partial<IUser>): Promise<IUser | null> {
    const existing = this.store.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...data, updatedAt: new Date() };
    this.store.set(id, updated);
    return updated;
  }
}
