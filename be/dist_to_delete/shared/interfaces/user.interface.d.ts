import { Role } from '../enums/role.enum';
export interface IUser {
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
