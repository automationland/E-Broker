import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type UserProgressDocument = HydratedDocument<UserProgress>;

@Schema({ timestamps: true })
export class UserProgress {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Course',
    required: true,
  })
  courseId: MongooseSchema.Types.ObjectId;

  /** Last viewed slide — used for the Resume feature */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Slide' })
  lastSlideId?: MongooseSchema.Types.ObjectId;

  /** Flat array of completed slide IDs — fast $in queries */
  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Slide', default: [] })
  completedSlides: MongooseSchema.Types.ObjectId[];

  @Prop({
    type: String,
    enum: ['learning', 'completed'],
    default: 'learning',
  })
  status: 'learning' | 'completed';

  @Prop()
  updatedAt: Date;
}

export const UserProgressSchema = SchemaFactory.createForClass(UserProgress);

// Unique: one progress record per user per course
UserProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });
