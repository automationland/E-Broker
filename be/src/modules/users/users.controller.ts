import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  SwaggerBadRequestResponse,
  SwaggerNotFoundResponse,
} from 'src/shared/decorators/swagger-response.decorator';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo user mới' })
  @ApiCreatedResponse({ description: 'User được tạo thành công' })
  @SwaggerBadRequestResponse('Dữ liệu không hợp lệ')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách users' })
  @ApiOkResponse({ description: 'Danh sách user' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết user' })
  @ApiOkResponse({ description: 'Chi tiết user' })
  @SwaggerNotFoundResponse('Không tìm thấy user', 'USER_NOT_FOUND')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật user' })
  @ApiOkResponse({ description: 'User đã được cập nhật' })
  @SwaggerNotFoundResponse('Không tìm thấy user', 'USER_NOT_FOUND')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa user' })
  @ApiOkResponse({ description: 'Xóa user thành công' })
  @SwaggerNotFoundResponse('Không tìm thấy user', 'USER_NOT_FOUND')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
