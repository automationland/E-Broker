import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RefreshDto {
  @ApiProperty({
    example: 'your-refresh-token',
    description: 'Refresh token để lấy access token mới',
  })
  @IsString()
  refreshToken!: string;
}
