import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type TenantDocument = HydratedDocument<Tenant>;

class BrandingConfig {
  @ApiPropertyOptional({ example: 'https://cdn.example.com/logo.png' })
  @Prop()
  logoUrl?: string;

  @ApiPropertyOptional({ example: '#1a73e8' })
  @Prop()
  themeColor?: string;

  @ApiPropertyOptional({ example: '#f2f2f2' })
  @Prop()
  secondaryColor?: string;
}

class NotificationDefaults {
  @ApiPropertyOptional({ type: String })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'NotificationTemplate' })
  coursePublishedTemplateId?: MongooseSchema.Types.ObjectId;

  @ApiPropertyOptional({ type: String })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'NotificationTemplate' })
  lessonCompletedTemplateId?: MongooseSchema.Types.ObjectId;

  @ApiPropertyOptional({ type: String })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'NotificationTemplate' })
  reminderTemplateId?: MongooseSchema.Types.ObjectId;
}

class SsoProviderConfig {
  @ApiProperty({ enum: ['google', 'azure_ad'], example: 'google' })
  @Prop({ required: true, type: String, enum: ['google', 'azure_ad'] })
  provider: 'google' | 'azure_ad';

  @ApiPropertyOptional({ example: 'google-client-id-xyz' })
  @Prop()
  clientId?: string;

  @Prop({ select: false })
  clientSecret?: string;

  @ApiPropertyOptional({ example: 'gamebroker.onmicrosoft.com' })
  @Prop()
  tenant?: string;

  @ApiPropertyOptional({ example: '@gamebroker.com' })
  @Prop()
  domainHint?: string;
}

class SsoConfig {
  @ApiPropertyOptional({ default: false, example: false })
  @Prop({ default: false })
  enabled: boolean;

  @ApiPropertyOptional({ type: [SsoProviderConfig] })
  @Prop({ type: [SsoProviderConfig], _id: false, default: [] })
  providers: SsoProviderConfig[];
}

class TenantSettings {
  @ApiPropertyOptional({ example: 'Asia/Ho_Chi_Minh' })
  @Prop()
  timezone?: string;

  @ApiPropertyOptional({ example: 'vi-VN' })
  @Prop()
  defaultLanguage?: string;
}

@Schema({ timestamps: true })
export class Tenant {
  @ApiProperty({ example: 'GameBroker Vietnam' })
  @Prop({ required: true })
  name: string;

  @ApiProperty({ example: 'gamebroker-vn' })
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @ApiPropertyOptional({ enum: ['active', 'inactive'], example: 'active' })
  @Prop({ type: String, enum: ['active', 'inactive'], default: 'active' })
  status: 'active' | 'inactive';

  @ApiPropertyOptional({ type: BrandingConfig })
  @Prop({ type: BrandingConfig, _id: false, default: {} })
  branding: BrandingConfig;

  @ApiPropertyOptional({ type: NotificationDefaults })
  @Prop({ type: NotificationDefaults, _id: false, default: {} })
  notifications: NotificationDefaults;

  @ApiPropertyOptional({ type: SsoConfig })
  @Prop({ type: SsoConfig, _id: false, default: {} })
  sso: SsoConfig;

  @ApiPropertyOptional({ type: TenantSettings })
  @Prop({ type: TenantSettings, _id: false, default: {} })
  settings: TenantSettings;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);

TenantSchema.index({ slug: 1 }, { unique: true });
TenantSchema.index({ status: 1 });
