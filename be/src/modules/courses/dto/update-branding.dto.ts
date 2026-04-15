import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateCourseBrandingDto {
  @ApiPropertyOptional({ example: '#ff0000' })
  @IsString()
  @IsOptional()
  themeColor?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/logo.png' })
  @IsString()
  @IsOptional()
  logo?: string;
}
