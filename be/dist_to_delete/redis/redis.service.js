"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = __importDefault(require("ioredis"));
let RedisService = RedisService_1 = class RedisService {
    configService;
    logger = new common_1.Logger(RedisService_1.name);
    client;
    constructor(configService) {
        this.configService = configService;
    }
    async onModuleInit() {
        const redisUrl = this.configService.get('REDIS_URL') ||
            this.configService.get('auth.redisUrl') ||
            'redis://localhost:6379';
        this.logger.log(`Connecting to Redis at ${redisUrl}...`);
        this.client = new ioredis_1.default(redisUrl, {
            maxRetriesPerRequest: null,
            retryStrategy: (times) => {
                const delay = Math.min(times * 100, 10000);
                if (times % 5 === 0) {
                    this.logger.warn(`Redis reconnection attempt #${times} in ${delay}ms...`);
                }
                return delay;
            },
        });
        this.client.on('connect', () => this.logger.log('Connected to Redis'));
        this.client.on('ready', () => this.logger.log('Redis is ready'));
        this.client.on('error', (err) => {
            if (err.code === 'ECONNREFUSED') {
                this.logger.debug?.('Redis connection refused. Retrying...');
            }
            else {
                this.logger.error('Redis connection error', err);
            }
        });
        this.client.on('reconnecting', () => this.logger.debug?.('Redis reconnecting...'));
    }
    async onModuleDestroy() {
        if (this.client) {
            await this.client.quit();
            this.logger.log('Redis connection closed');
        }
    }
    getClient() {
        return this.client;
    }
    async isReady() {
        try {
            const status = this.client?.status;
            return status === 'ready';
        }
        catch {
            return false;
        }
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisService);
//# sourceMappingURL=redis.service.js.map