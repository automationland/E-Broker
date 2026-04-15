import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import type { IUser } from '../shared/interfaces/user.interface';
import { TenantContextService } from '../common/context/tenant-context.service';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersInMemoryRepository extends UsersRepository {
  private readonly logger = new Logger(UsersInMemoryRepository.name);
  private readonly store = new Map<string, IUser>();

  constructor(tenantContextService: TenantContextService) {
    super(tenantContextService);
  }

  async create(data: {
    email: string;
    passwordHash: string;
    fullName?: string;
    role: string;
  }): Promise<IUser> {
    const user = this.applyCurrentTenant<IUser>({
      id: crypto.randomUUID(),
      email: data.email,
      fullName: data.fullName,
      passwordHash: data.passwordHash,
      role: data.role as IUser['role'],
      createdAt: new Date(),
    });
    this.store.set(user.id, user);
    this.logger.log(`User created in-memory: ${user.email}`);
    return user;
  }

  async findById(id: string): Promise<IUser | null> {
    const user = this.store.get(id);
    if (!user || !this.isInCurrentTenant(user)) {
      return null;
    }
    return user;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    for (const user of this.store.values()) {
      if (user.email === email && this.isInCurrentTenant(user)) {
        return user;
      }
    }
    return null;
  }

  async update(id: string, data: Partial<IUser>): Promise<IUser | null> {
    const existing = this.store.get(id);
    if (!existing || !this.isInCurrentTenant(existing)) return null;
    const { tenant_id: _tenantId, ...safeData } = data;
    const updated: IUser = {
      ...existing,
      ...safeData,
      tenant_id: existing.tenant_id,
      updatedAt: new Date(),
    };
    this.store.set(id, updated);
    return updated;
  }
}
