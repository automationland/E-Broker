import { Role } from '../enums/role.enum';
import { ITenantAware } from './tenant-aware.interface';

export interface IUser extends ITenantAware {
  id: string;
  email: string;
  fullName?: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
  updatedAt?: Date;
}

export interface IUserResponse {
  id: string;
  email: string;
  fullName?: string;
  role: Role;
}
