import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private client!: SupabaseClient;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const url = this.configService.get<string>('SUPABASE_URL');
    const anonKey = this.configService.get<string>('SUPABASE_ANON_KEY');
    const serviceRoleKey = this.configService.get<string>(
      'SUPABASE_SERVICE_ROLE_KEY',
    );
    const keyToUse = serviceRoleKey ?? anonKey;

    if (!url || !keyToUse) {
      throw new Error(
        'Supabase config missing: SUPABASE_URL and SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY are required.',
      );
    }

    this.client = createClient(url, keyToUse, {
      auth: { persistSession: false, autoRefreshToken: false },
    }) as SupabaseClient;

    this.logger.log('Supabase client initialized');
    await this.healthCheck();
  }

  getClient(): SupabaseClient {
    return this.client;
  }

  async healthCheck(): Promise<void> {
    try {
      const { data, error } = (await this.client.storage.listBuckets()) as {
        data: { id: string }[] | null;
        error: { message: string } | null;
      };

      if (error) {
        this.logger.warn(`Supabase health check failed: ${error.message}`);
        return;
      }

      this.logger.log(`Supabase health check ok: ${data?.length ?? 0} buckets`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Supabase health check error: ${message}`);
    }
  }

  async uploadFile(params: {
    bucket?: string;
    path: string;
    file: Buffer | Uint8Array;
    contentType?: string;
    upsert?: boolean;
  }): Promise<string> {
    const bucket = params.bucket ?? this.getDefaultBucket();
    const { data, error } = (await this.client.storage
      .from(bucket)
      .upload(params.path, params.file, {
        contentType: params.contentType,
        upsert: params.upsert ?? true,
      })) as {
      data: { path: string } | null;
      error: { message: string } | null;
    };

    if (error) {
      throw new Error(`Supabase upload failed: ${error.message}`);
    }

    return data?.path ?? params.path;
  }

  async deleteFile(params: { bucket?: string; path: string }): Promise<void> {
    const bucket = params.bucket ?? this.getDefaultBucket();
    const { error } = (await this.client.storage
      .from(bucket)
      .remove([params.path])) as { error: { message: string } | null };

    if (error) {
      throw new Error(`Supabase delete failed: ${error.message}`);
    }
  }

  getPublicUrl(params: { bucket?: string; path: string }): string {
    const bucket = params.bucket ?? this.getDefaultBucket();
    const { data } = this.client.storage
      .from(bucket)
      .getPublicUrl(params.path) as { data: { publicUrl: string } };
    return data.publicUrl;
  }

  private getDefaultBucket(): string {
    const bucket = this.configService.get<string>('SUPABASE_STORAGE_BUCKET');
    if (!bucket) {
      throw new Error(
        'SUPABASE_STORAGE_BUCKET is required for storage access.',
      );
    }
    return bucket;
  }
}
