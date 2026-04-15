import { Module } from '@nestjs/common';
import { TenantsModule } from '../tenants/tenants.module';
import { UsersService } from './users.service';
import { USERS_REPOSITORY } from './users.repository';
import { UsersInMemoryRepository } from './users.repository.in-memory';

@Module({
  imports: [TenantsModule],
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
