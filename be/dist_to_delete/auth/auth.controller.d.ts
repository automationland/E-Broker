import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import type { JwtUser } from './decorators/current-user.decorator';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        user: import("../shared/interfaces/user.interface").IUserResponse;
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
    }>;
    login(dto: LoginDto): Promise<{
        user: import("../shared/interfaces/user.interface").IUserResponse;
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
    }>;
    refresh(dto: RefreshDto): Promise<{
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresIn: number;
        };
    }>;
    logout(user: JwtUser, body: {
        refreshToken: string;
    }): Promise<{
        success: boolean;
    }>;
    me(user: JwtUser): Promise<import("../shared/interfaces/user.interface").IUserResponse>;
}
