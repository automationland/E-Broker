import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true })
export class Category {
  @ApiPropertyOptional({ type: String, example: '664f1a2b3c4d5e6f7a8b9c0d' })
  @Prop({ type: MongooseSchema.Types.ObjectId, index: true })
  tenantId?: MongooseSchema.Types.ObjectId;

  @ApiProperty({ example: 'Lập trình Backend' })
  @Prop({ required: true })
  name: string;

  @ApiProperty({ example: 'lap-trinh-backend' })
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @ApiPropertyOptional({ example: 'Các khóa học về Backend' })
  @Prop()
  description?: string;

  @ApiPropertyOptional({ type: String, example: '664f1a2b3c4d5e6f7a8b9c1d' })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', default: null })
  parentId?: MongooseSchema.Types.ObjectId;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index({ slug: 1 });
CategorySchema.index({ tenantId: 1 });
CategorySchema.index({ parentId: 1 });
