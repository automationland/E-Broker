import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import type { IUser, IUserResponse } from '../shared/interfaces/user.interface';
import { Role } from '../shared/enums/role.enum';
import { USERS_REPOSITORY } from './users.repository';
import type { IUsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
  ) {}

  async create(
    email: string,
    password: string,
    fullName?: string,
    role: Role = Role.STUDENT,
  ): Promise<IUserResponse> {
    const existing = await this.usersRepository.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.usersRepository.create({
      email,
      passwordHash,
      fullName,
      role,
    });

    return this.toResponse(user);
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<IUserResponse | null> {
    const user = await this.usersRepository.findByEmail(email);
    if (!user) return null;

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return null;

    return this.toResponse(user);
  }

  async findById(id: string): Promise<IUserResponse> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toResponse(user);
  }

  private toResponse(user: IUser): IUserResponse {
    const userObj = { ...user };
    delete (userObj as { passwordHash?: string }).passwordHash;
    return userObj as unknown as IUserResponse;
  }
}
