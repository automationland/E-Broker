import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type NotificationTemplateDocument =
  HydratedDocument<NotificationTemplate>;

@Schema({ timestamps: true })
export class NotificationTemplate {
  @Prop({ type: MongooseSchema.Types.ObjectId, index: true })
  tenantId?: MongooseSchema.Types.ObjectId;

  @Prop({
    required: true,
    type: String,
    enum: ['course_published', 'lesson_completed', 'reminder'],
  })
  type: 'course_published' | 'lesson_completed' | 'reminder';

  @Prop({ required: true, type: String, enum: ['email', 'in_app'] })
  channel: 'email' | 'in_app';

  @Prop()
  subject?: string;

  @Prop({ required: true })
  body: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [String], default: [] })
  variables: string[];
}

export const NotificationTemplateSchema =
  SchemaFactory.createForClass(NotificationTemplate);

NotificationTemplateSchema.index({ tenantId: 1, type: 1, channel: 1 });
NotificationTemplateSchema.index({ type: 1, isActive: 1 });
