import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  IsBoolean,
  ValidateNested,
  IsIn,
  IsMongoId,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ActionDto {
  @ApiProperty({ example: 'navigate_to', description: 'Loại hành động' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiPropertyOptional({
    example: 'slide_2',
    description: 'ID của đối tượng bị tác động',
  })
  @IsString()
  @IsOptional()
  targetId?: string;

  @ApiPropertyOptional({
    example: '{"params": 1}',
    description: 'Giá trị truyền vào (JSON string hoặc text)',
  })
  @IsString()
  @IsOptional()
  value?: string;
}

export class TriggerDto {
  @ApiProperty({ example: 'click', description: 'Sự kiện kích hoạt' })
  @IsString()
  @IsNotEmpty()
  on: string;

  @ApiPropertyOptional({
    example: 'button_1',
    description: 'ID element kích hoạt',
  })
  @IsString()
  @IsOptional()
  targetId?: string;

  @ApiPropertyOptional({
    type: [ActionDto],
    description: 'Danh sách hành động khi kích hoạt',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActionDto)
  @IsOptional()
  actions?: ActionDto[];
}

export class AnimationDto {
  @ApiProperty({ example: 'text_1', description: 'ID element chạy hiệu ứng' })
  @IsString()
  @IsNotEmpty()
  targetId: string;

  @ApiProperty({
    example: 'bounce',
    description: 'Tên hiệu ứng (CSS hoặc Anime.js)',
  })
  @IsString()
  @IsNotEmpty()
  effect: string;

  @ApiPropertyOptional({ example: 0.5, description: 'Điểm bắt đầu (giây)' })
  @IsNumber()
  @IsOptional()
  at?: number;

  @ApiPropertyOptional({ example: 1, description: 'Thời gian chạy (giây)' })
  @IsNumber()
  @IsOptional()
  duration?: number;
}

export class ElementDto {
  @ApiProperty({
    example: 'img_1',
    description: 'ID duy nhất của element trong slide',
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    example: 'image',
    description: 'Loại element (text, image, shape)',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiPropertyOptional({
    example: { src: 'abc.png' },
    description: 'Cấu hình chi tiết (JSON)',
  })
  @IsOptional()
  config?: any;

  @ApiPropertyOptional({ example: 100 })
  @IsNumber()
  @IsOptional()
  x?: number;

  @ApiPropertyOptional({ example: 200 })
  @IsNumber()
  @IsOptional()
  y?: number;

  @ApiPropertyOptional({ example: 300 })
  @IsNumber()
  @IsOptional()
  width?: number;

  @ApiPropertyOptional({ example: 400 })
  @IsNumber()
  @IsOptional()
  height?: number;
}

export class SlideContentDto {
  @ApiPropertyOptional({
    type: () => [ElementDto],
    example: [
      {
        id: 'text_1',
        type: 'text',
        x: 100,
        y: 50,
        config: { text: 'Chào mừng!', color: '#000', fontSize: 24 },
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ElementDto)
  @IsOptional()
  elements?: ElementDto[];

  @ApiPropertyOptional({
    type: () => [AnimationDto],
    example: [{ targetId: 'text_1', effect: 'fade-in', at: 0, duration: 1.5 }],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnimationDto)
  @IsOptional()
  animations?: AnimationDto[];

  @ApiPropertyOptional({
    type: () => [TriggerDto],
    example: [
      {
        on: 'click',
        targetId: 'btn_heart',
        actions: [{ type: 'play_sound', value: 'pop.mp3' }],
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TriggerDto)
  @IsOptional()
  triggers?: TriggerDto[];
}

export class GameConfigDto {
  @ApiPropertyOptional({
    enum: ['quiz', 'match', 'swipe', 'memory_flip', 'fill_blank', 'drag_drop'],
  })
  @IsString()
  @IsIn(['quiz', 'match', 'swipe', 'memory_flip', 'fill_blank', 'drag_drop'])
  @IsOptional()
  gameType?: string;

  @IsOptional()
  data?: any;

  @IsOptional()
  correctAnswer?: any;
}

export class CreateSlideDto {
  @ApiProperty({ example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @IsMongoId()
  @IsNotEmpty()
  courseId: string;

  @ApiPropertyOptional({ example: '664f1b2b3c4d5e6f7a8b9c1d' })
  @IsMongoId()
  @IsOptional()
  lessonId?: string;

  @ApiPropertyOptional({ example: 'Slide 1' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsNumber()
  @IsOptional()
  order?: number;

  @ApiProperty({ enum: ['content', 'game', 'video'], example: 'content' })
  @IsString()
  @IsIn(['content', 'game', 'video'])
  @IsNotEmpty()
  type: 'content' | 'game' | 'video';

  @IsString()
  @IsOptional()
  audioUrl?: string;

  @IsBoolean()
  @IsOptional()
  audioAutoPlay?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  requiredElementIds?: string[];

  @ApiPropertyOptional({ type: () => SlideContentDto })
  @ValidateNested()
  @Type(() => SlideContentDto)
  @IsOptional()
  content?: SlideContentDto;

  @ValidateNested()
  @Type(() => GameConfigDto)
  @IsOptional()
  gameConfig?: GameConfigDto;
}
