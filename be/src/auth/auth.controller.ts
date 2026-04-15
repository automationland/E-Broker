import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import type { JwtUser } from './decorators/current-user.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { SwaggerBadRequestResponse } from '../shared/decorators/swagger-response.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Đăng ký tài khoản mới' })
  @ApiCreatedResponse({
    description: 'Đăng ký thành công, trả về thông tin user và tokens',
    schema: {
      example: {
        user: {
          id: 'uuid',
          email: 'user@example.com',
          fullName: 'John Doe',
          role: 'student',
        },
        tokens: { accessToken: '...', refreshToken: '...', expiresIn: 3600 },
      },
    },
  })
  @SwaggerBadRequestResponse('Email đã tồn tại hoặc dữ liệu không hợp lệ')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đăng nhập vào hệ thống' })
  @ApiOkResponse({
    description: 'Đăng nhập thành công, trả về thông tin user và tokens',
    schema: {
      example: {
        user: {
          id: 'uuid',
          email: 'user@example.com',
          fullName: 'John Doe',
          role: 'student',
        },
        tokens: { accessToken: '...', refreshToken: '...', expiresIn: 3600 },
      },
    },
  })
  @SwaggerBadRequestResponse('Thông tin đăng nhập không chính xác')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Làm mới Access Token bằng Refresh Token' })
  @ApiOkResponse({
    description: 'Trả về tokens mới',
    schema: {
      example: {
        tokens: { accessToken: '...', refreshToken: '...', expiresIn: 3600 },
      },
    },
  })
  @SwaggerBadRequestResponse('Refresh token không hợp lệ hoặc đã hết hạn')
  async refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Đăng xuất và hủy session' })
  @ApiOkResponse({
    description: 'Đăng xuất thành công',
    schema: { example: { success: true } },
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refreshToken: { type: 'string', example: 'your-refresh-token' },
      },
    },
  })
  async logout(
    @CurrentUser() user: JwtUser,
    @Body() body: { refreshToken: string },
  ) {
    return this.authService.logout(user.jti, body.refreshToken, user.sid);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lấy thông tin profile người dùng hiện tại' })
  @ApiOkResponse({
    description: 'Thông tin cá nhân của user',
    schema: {
      example: {
        id: 'uuid',
        email: 'user@example.com',
        fullName: 'John Doe',
        role: 'student',
      },
    },
  })
  async me(@CurrentUser() user: JwtUser) {
    return this.authService.getMe(user.userId);
  }
}
