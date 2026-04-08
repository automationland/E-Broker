import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    if (getApps().length === 0) {
      initializeApp({
        credential: cert('./serviceAccountKey.json'),
        storageBucket: this.configService.get<string>(
          'FIREBASE_STORAGE_BUCKET',
        ),
      });
      this.logger.log('🔥 Firebase Admin SDK Initialized');
    }
  }

  getStorage() {
    return getStorage().bucket();
  }

  getCDNUrl(filePath: string): string {
    const cdnDomain = this.configService.get<string>(
      'CDN_DOMAIN',
      'https://your-cloudfront-domain.com',
    );
    return `${cdnDomain}/${filePath}`;
  }
}
