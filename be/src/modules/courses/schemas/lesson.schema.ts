import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type LessonDocument = HydratedDocument<Lesson>;

@Schema({ timestamps: true })
export class Lesson {
  @ApiProperty({ type: String, example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Course',
    required: true,
    index: true,
  })
  courseId: MongooseSchema.Types.ObjectId;

  @ApiProperty({ example: 'Bài 1: Giới thiệu Node.js' })
  @Prop({ required: true })
  title: string;

  @ApiPropertyOptional({ example: 'Tổng quan về Node.js và V8 Engine' })
  @Prop()
  description?: string;

  @ApiProperty({ example: 1 })
  @Prop({ required: true, default: 0 })
  order: number;

  @ApiPropertyOptional({ example: true })
  @Prop({ default: false })
  isPublished: boolean;
}

export const LessonSchema = SchemaFactory.createForClass(Lesson);

LessonSchema.index({ courseId: 1, order: 1 });
