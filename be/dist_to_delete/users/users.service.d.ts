import type { IUserResponse } from '../shared/interfaces/user.interface';
import { Role } from '../shared/enums/role.enum';
import type { IUsersRepository } from './users.repository';
export declare class UsersService {
    private readonly usersRepository;
    constructor(usersRepository: IUsersRepository);
    create(email: string, password: string, fullName?: string, role?: Role): Promise<IUserResponse>;
    validateUser(email: string, password: string): Promise<IUserResponse | null>;
    findById(id: string): Promise<IUserResponse>;
    private toResponse;
}
