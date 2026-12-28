import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
export declare class AttendanceService {
    private prisma;
    private redis;
    private config;
    constructor(prisma: PrismaService, redis: RedisService, config: ConfigService);
    private getTodayIst;
    private signQrPayload;
    generateRotatingQr(gymId: string): Promise<{
        qrToken: string;
        qrDataUrl: string;
        expiresAt: number;
        refreshIntervalSeconds: number;
    }>;
    generateReceptionQrByDisplayToken(displayToken: string): Promise<{
        qrToken: string;
        qrDataUrl: string;
        expiresAt: number;
        refreshIntervalSeconds: number;
        gymName: string;
    }>;
    checkInByQr(gymId: string, userId: string, qrToken: string): Promise<{
        checkedIn: boolean;
        memberName: string;
        memberCode: string;
        checkInAt: Date;
        attendanceId: string;
    }>;
    manualCheckIn(gymId: string, memberId: string): Promise<{
        id: string;
        createdAt: Date;
        gymId: string;
        memberId: string;
        checkInAt: Date;
        method: string;
        checkInDate: string;
        qrNonce: string | null;
    }>;
    listAttendance(gymId: string, date?: string): Promise<({
        member: {
            id: string;
            name: string;
            phone: string;
            status: import(".prisma/client").$Enums.MemberStatus;
            memberCode: string;
        };
    } & {
        id: string;
        createdAt: Date;
        gymId: string;
        memberId: string;
        checkInAt: Date;
        method: string;
        checkInDate: string;
        qrNonce: string | null;
    })[]>;
}
