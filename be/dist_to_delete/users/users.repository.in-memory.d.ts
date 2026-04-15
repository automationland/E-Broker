import type { IUser } from '../shared/interfaces/user.interface';
import { IUsersRepository } from './users.repository';
export declare class UsersInMemoryRepository implements IUsersRepository {
    private readonly logger;
    private readonly store;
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
