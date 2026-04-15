import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  SwaggerBadRequestResponse,
  SwaggerNotFoundResponse,
} from 'src/shared/decorators/swagger-response.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@ApiTags('Users (Management)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo user mới (Quản trị viên)' })
  @ApiCreatedResponse({ description: 'User được tạo thành công' })
  @SwaggerBadRequestResponse('Dữ liệu không hợp lệ')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả users' })
  @ApiOkResponse({ description: 'Danh sách user hệ thống' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết một user theo ID' })
  @ApiOkResponse({ description: 'Thông tin chi tiết user' })
  @SwaggerNotFoundResponse('Không tìm thấy user', 'USER_NOT_FOUND')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin user' })
  @ApiOkResponse({ description: 'User đã được cập nhật thành công' })
  @SwaggerNotFoundResponse('Không tìm thấy user', 'USER_NOT_FOUND')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa user khỏi hệ thống' })
  @ApiOkResponse({ description: 'Xóa user thành công' })
  @SwaggerNotFoundResponse('Không tìm thấy user', 'USER_NOT_FOUND')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
