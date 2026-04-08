import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AssetDocument = HydratedDocument<Asset>;

@Schema({ timestamps: true })
export class Asset {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileUrl: string;

  @Prop({
    required: true,
    type: String,
    enum: ['image', 'video', 'audio', 'pdf'],
  })
  fileType: 'image' | 'video' | 'audio' | 'pdf';

  @Prop({ required: true })
  size: number;

  @Prop()
  cdnUrl?: string;
}

export const AssetSchema = SchemaFactory.createForClass(Asset);

AssetSchema.index({ userId: 1, fileType: 1 });
