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
    config;
    logger = new common_1.Logger(RedisService_1.name);
    client;
    constructor(config) {
        this.config = config;
        const rawUrl = this.config.get('REDIS_URL')?.trim();
        const hadTlsFlag = rawUrl?.includes('--tls') || rawUrl?.includes('upstash.io');
        const cleanedUrl = rawUrl
            ?.replace(/^['"]|['"]$/g, '')
            ?.replace(/^redis-cli\s+.*?(rediss?:\/\/\S+).*$/, '$1')
            ?.trim();
        if (cleanedUrl) {
            let normalizedUrl = cleanedUrl.startsWith('redis://') || cleanedUrl.startsWith('rediss://')
                ? cleanedUrl
                : `redis://${cleanedUrl}`;
            if (hadTlsFlag && normalizedUrl.startsWith('redis://')) {
                normalizedUrl = normalizedUrl.replace(/^redis:\/\//, 'rediss://');
            }
            try {
                new URL(normalizedUrl);
            }
            catch (e) {
                this.logger.error(`Invalid REDIS_URL format. Expected redis://... or rediss://..., got length=${cleanedUrl.length}`);
                throw e;
            }
            this.client = new ioredis_1.default(normalizedUrl, {
                maxRetriesPerRequest: null,
                ...(normalizedUrl.startsWith('rediss://') ? { tls: {} } : {}),
            });
        }
        else {
            this.client = new ioredis_1.default({
                host: this.config.get('REDIS_HOST', 'localhost'),
                port: this.config.get('REDIS_PORT', 6380),
                password: this.config.get('REDIS_PASSWORD') || undefined,
                maxRetriesPerRequest: null,
            });
        }
    }
    async get(key) {
        return this.client.get(key);
    }
    async set(key, value, ttlSeconds) {
        if (ttlSeconds) {
            await this.client.set(key, value, 'EX', ttlSeconds);
        }
        else {
            await this.client.set(key, value);
        }
    }
    async setNx(key, value, ttlSeconds) {
        const res = await this.client.set(key, value, 'EX', ttlSeconds, 'NX');
        return res === 'OK';
    }
    async del(key) {
        await this.client.del(key);
    }
    onModuleDestroy() {
        this.client.disconnect();
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisService);
//# sourceMappingURL=redis.service.js.map