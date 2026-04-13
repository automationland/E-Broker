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
  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsOptional()
  targetId?: string;

  @IsString()
  @IsOptional()
  value?: string;
}

export class TriggerDto {
  @IsString()
  @IsNotEmpty()
  on: string;

  @IsString()
  @IsOptional()
  targetId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActionDto)
  @IsOptional()
  actions?: ActionDto[];
}

export class AnimationDto {
  @IsString()
  @IsNotEmpty()
  targetId: string;

  @IsString()
  @IsNotEmpty()
  effect: string;

  @IsNumber()
  @IsOptional()
  at?: number;

  @IsNumber()
  @IsOptional()
  duration?: number;
}

export class ElementDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsOptional()
  config?: any;

  @IsNumber()
  @IsOptional()
  x?: number;

  @IsNumber()
  @IsOptional()
  y?: number;

  @IsNumber()
  @IsOptional()
  width?: number;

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
