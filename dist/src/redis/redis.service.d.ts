import { OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
export declare class RedisService implements OnModuleDestroy {
    private config;
    private readonly logger;
    readonly client: Redis;
    constructor(config: ConfigService);
    get(key: string): Promise<string | null>;
    set(key: string, value: string, ttlSeconds?: number): Promise<void>;
    setNx(key: string, value: string, ttlSeconds: number): Promise<boolean>;
    del(key: string): Promise<void>;
    onModuleDestroy(): void;
}
