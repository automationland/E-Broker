import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type CourseDocument = HydratedDocument<Course>;

class CourseConfig {
  @ApiPropertyOptional({ example: '#1a73e8' })
  @Prop()
  themeColor?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/logo.png' })
  @Prop()
  logo?: string;

  @ApiPropertyOptional({ default: 70, example: 70 })
  @Prop({ default: 70 })
  passScore: number;

  @ApiPropertyOptional({ default: 3, example: 3 })
  @Prop({ default: 3 })
  maxAttempts: number;

  /** Optional global time limit for non-timed games (seconds) */
  @ApiPropertyOptional({ example: 300 })
  @Prop()
  gameTimeLimitSeconds?: number;

  @ApiPropertyOptional({ default: false, example: true })
  @Prop({ default: false })
  isPublished: boolean;
}

@Schema({ timestamps: true })
export class Course {
  @ApiProperty({ example: 'gamebroker-vietnam-tenant-id' })
  @Prop({ required: true, index: true })
  tenantId: string;

  @ApiProperty({ example: 'Khóa học Node.js cơ bản' })
  @Prop({ required: true })
  title: string;

  @ApiPropertyOptional({ example: 'Học Node.js từ con số 0' })
  @Prop()
  description?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/thumb.jpg' })
  @Prop()
  thumbnail?: string;

  @ApiPropertyOptional({ type: String, example: 'category-id-xyz' })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', index: true })
  categoryId?: MongooseSchema.Types.ObjectId;

  @ApiProperty({ type: [String], default: [], example: ['backend', 'nodejs'] })
  @Prop({ type: [String], default: [] })
  tags: string[];

  @ApiProperty({ type: String, example: 'instructor-id-123' })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  instructorId: MongooseSchema.Types.ObjectId;

  @ApiProperty({ type: () => CourseConfig })
  @Prop({ type: CourseConfig, _id: false, default: {} })
  config: CourseConfig;
}

export const CourseSchema = SchemaFactory.createForClass(Course);

CourseSchema.index({ tenantId: 1, 'config.isPublished': 1 });
CourseSchema.index({ instructorId: 1 });
