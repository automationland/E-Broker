import type { IUser } from '../shared/interfaces/user.interface';
import { BaseRepository } from '../common/database/base.repository';
export declare const USERS_REPOSITORY = "USERS_REPOSITORY";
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
export declare abstract class UsersRepository extends BaseRepository implements IUsersRepository {
    abstract create(data: {
        email: string;
        passwordHash: string;
        fullName?: string;
        role: string;
    }): Promise<IUser>;
    abstract findById(id: string): Promise<IUser | null>;
    abstract findByEmail(email: string): Promise<IUser | null>;
    abstract update(id: string, data: Partial<IUser>): Promise<IUser | null>;
}
