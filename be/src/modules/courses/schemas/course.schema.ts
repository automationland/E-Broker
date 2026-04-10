import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type CourseDocument = HydratedDocument<Course>;

class CourseConfig {
  @Prop()
  themeColor?: string;

  @Prop({ default: 70 })
  passScore: number;

  @Prop({ default: 3 })
  maxAttempts: number;

  /** Optional global time limit for non-timed games (seconds) */
  @Prop()
  gameTimeLimitSeconds?: number;

  @Prop({ default: false })
  isPublished: boolean;
}

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true, index: true })
  tenantId: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop()
  thumbnail?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', index: true })
  categoryId?: MongooseSchema.Types.ObjectId;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  instructorId: MongooseSchema.Types.ObjectId;

  @Prop({ type: CourseConfig, _id: false, default: {} })
  config: CourseConfig;
}

export const CourseSchema = SchemaFactory.createForClass(Course);

CourseSchema.index({ tenantId: 1, 'config.isPublished': 1 });
CourseSchema.index({ instructorId: 1 });
CourseSchema.index({ categoryId: 1 });
