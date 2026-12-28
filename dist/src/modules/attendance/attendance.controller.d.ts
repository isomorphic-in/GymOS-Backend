import { AttendanceService } from './attendance.service';
import { AuthUser, TenantContext } from '../../common/decorators/current-user.decorator';
declare class QrCheckInDto {
    qrToken: string;
}
declare class ManualCheckInDto {
    memberId: string;
}
export declare class AttendanceController {
    private readonly attendanceService;
    constructor(attendanceService: AttendanceService);
    receptionQr(displayToken: string): Promise<{
        qrToken: string;
        qrDataUrl: string;
        expiresAt: number;
        refreshIntervalSeconds: number;
        gymName: string;
    }>;
    getQr(tenant: TenantContext): Promise<{
        qrToken: string;
        qrDataUrl: string;
        expiresAt: number;
        refreshIntervalSeconds: number;
    }>;
    qrCheckIn(tenant: TenantContext, user: AuthUser, dto: QrCheckInDto): Promise<{
        checkedIn: boolean;
        memberName: string;
        memberCode: string;
        checkInAt: Date;
        attendanceId: string;
    }>;
    manualCheckIn(tenant: TenantContext, dto: ManualCheckInDto): Promise<{
        id: string;
        createdAt: Date;
        gymId: string;
        memberId: string;
        checkInAt: Date;
        method: string;
        checkInDate: string;
        qrNonce: string | null;
    }>;
    list(tenant: TenantContext, date?: string): Promise<({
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
export {};
