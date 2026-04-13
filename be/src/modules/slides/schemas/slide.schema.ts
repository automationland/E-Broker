import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SlideContent, SlideContentSchema } from './slide-content.schema';
import { GameConfig } from './game-config.schema';

export type SlideDocument = HydratedDocument<Slide>;

// ─── Main Slide Schema ───────────────────────────────────────────────────────

@Schema({ timestamps: true })
export class Slide {
  @ApiProperty({ type: String, example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true,
  })
  courseId: MongooseSchema.Types.ObjectId;

  @ApiPropertyOptional({ type: String, example: '664f1a2b3c4d5e6f7a8b9c1d' })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Lesson',
    index: true,
  })
  lessonId?: MongooseSchema.Types.ObjectId;

  @ApiPropertyOptional({ example: 'Bài học ôn tập từ vựng' })
  @Prop()
  title?: string;

  @ApiProperty({ example: 1 })
  @Prop({ required: true, default: 0 })
  order: number;

  @ApiProperty({ enum: ['content', 'game', 'video'], example: 'content' })
  @Prop({ required: true, type: String, enum: ['content', 'game', 'video'] })
  type: 'content' | 'game' | 'video';

  @ApiPropertyOptional({ example: 'https://cdn.example.com/audio/slide1.mp3' })
  @Prop()
  audioUrl?: string;

  @ApiPropertyOptional({ example: true })
  @Prop({ default: true })
  audioAutoPlay: boolean;

  @ApiPropertyOptional({
    type: [String],
    example: ['element_id_1', 'element_id_2'],
  })
  @Prop({ type: [String], default: [] })
  requiredElementIds: string[];

  @ApiPropertyOptional()
  @Prop({
    type: SlideContentSchema,
    default: () => ({ elements: [], animations: [], triggers: [] }),
  })
  content: SlideContent;

  @ApiPropertyOptional()
  @Prop({ type: GameConfig, _id: false })
  gameConfig?: GameConfig;
}

export const SlideSchema = SchemaFactory.createForClass(Slide);

SlideSchema.index({ courseId: 1, order: 1 });
SlideSchema.index({ courseId: 1, type: 1 });
SlideSchema.index({ lessonId: 1, order: 1 });
