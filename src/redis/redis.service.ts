import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  public readonly client: Redis;

  constructor(private config: ConfigService) {
    const rawUrl = this.config.get<string>('REDIS_URL')?.trim();
    const hadTlsFlag = rawUrl?.includes('--tls') || rawUrl?.includes('upstash.io');
    const cleanedUrl = rawUrl
      ?.replace(/^['"]|['"]$/g, '')
      ?.replace(/^redis-cli\s+.*?(rediss?:\/\/\S+).*$/, '$1')
      ?.trim();

    if (cleanedUrl) {
      let normalizedUrl =
        cleanedUrl.startsWith('redis://') || cleanedUrl.startsWith('rediss://')
          ? cleanedUrl
          : `redis://${cleanedUrl}`;
      if (hadTlsFlag && normalizedUrl.startsWith('redis://')) {
        normalizedUrl = normalizedUrl.replace(/^redis:\/\//, 'rediss://');
      }

      try {
        new URL(normalizedUrl);
      } catch (e) {
        this.logger.error(
          `Invalid REDIS_URL format. Expected redis://... or rediss://..., got length=${cleanedUrl.length}`,
        );
        throw e;
      }

      this.client = new Redis(normalizedUrl, {
        maxRetriesPerRequest: null,
        ...(normalizedUrl.startsWith('rediss://') ? { tls: {} } : {}),
      });
    } else {
      this.client = new Redis({
        host: this.config.get<string>('REDIS_HOST', 'localhost'),
        port: this.config.get<number>('REDIS_PORT', 6380),
        password: this.config.get<string>('REDIS_PASSWORD') || undefined,
        maxRetriesPerRequest: null,
      });
    }
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.set(key, value, 'EX', ttlSeconds);
    } else {
      await this.client.set(key, value);
    }
  }

  async setNx(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    const res = await this.client.set(key, value, 'EX', ttlSeconds, 'NX');
    return res === 'OK';
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  onModuleDestroy() {
    this.client.disconnect();
  }
}
