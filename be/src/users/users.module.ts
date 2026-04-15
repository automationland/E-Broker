import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { USERS_REPOSITORY } from './users.repository';
import { UsersInMemoryRepository } from './users.repository.in-memory';

@Module({
  providers: [
    UsersService,
    {
      provide: USERS_REPOSITORY,
      useClass: UsersInMemoryRepository,
    },
  ],
  exports: [UsersService],
})
export class UsersModule {}
