import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type UserActivityDocument = HydratedDocument<UserActivity>;

class CourseActivity {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Course' })
  courseId?: MongooseSchema.Types.ObjectId;

  @Prop({ default: 0 })
  slideViews: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Slide' })
  lastSlideId?: MongooseSchema.Types.ObjectId;

  @Prop()
  lastViewedAt?: Date;
}

@Schema({ timestamps: true })
export class UserActivity {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ default: 0 })
  loginCount: number;

  @Prop()
  lastLoginAt?: Date;

  @Prop({ default: 0 })
  totalSlideViews: number;

  @Prop({ type: [CourseActivity], _id: false, default: [] })
  courseStats: CourseActivity[];

  @Prop()
  lastActiveAt?: Date;
}

export const UserActivitySchema = SchemaFactory.createForClass(UserActivity);
