import { IsString, IsOptional } from 'class-validator';

export class UpdateCourseBrandingDto {
  @IsString()
  @IsOptional()
  themeColor?: string;

  @IsString()
  @IsOptional()
  logo?: string;
}
