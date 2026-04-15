import type { IUser } from '../shared/interfaces/user.interface';

export const USERS_REPOSITORY = 'USERS_REPOSITORY';

export interface IUsersRepository {
  create(data: {
    email: string;
    passwordHash: string;
    fullName?: string;
    role: string;
  }): Promise<IUser>;

  findById(id: string): Promise<IUser | null>;

  findByEmail(email: string): Promise<IUser | null>;

  update(id: string, data: Partial<IUser>): Promise<IUser | null>;
}
