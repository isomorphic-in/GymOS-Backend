import { ReportsService } from './reports.service';
import { AuthUser, TenantContext } from '../../common/decorators/current-user.decorator';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    today(tenant: TenantContext, user: AuthUser): Promise<{
        metrics: {
            todayCollection: number;
            outstandingDues: number;
            checkIns: number;
            newEnquiries: number;
            todayTrials: number;
            renewalsDueIn7Days: number;
            atRiskMembers: number;
        };
        dailyFollowUpList: {
            id: string;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            email: string | null;
            phone: string;
            deletedAt: Date | null;
            gymId: string;
            notes: string | null;
            stage: import(".prisma/client").$Enums.EnquiryStage;
            source: import(".prisma/client").$Enums.EnquirySource;
            assignedToId: string | null;
            nextFollowUpAt: Date | null;
            score: number;
            lastContactAt: Date | null;
            convertedMemberId: string | null;
        }[];
        recentTransactions: ({
            member: {
                name: string;
                memberCode: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            gymId: string;
            amount: number;
            memberId: string;
            transactionRef: string | null;
            paidAt: Date;
            notes: string | null;
            method: import(".prisma/client").$Enums.PaymentMethod;
            razorpayOrderId: string | null;
            razorpayPaymentId: string | null;
            idempotencyKey: string | null;
            subscriptionId: string | null;
            recordedById: string | null;
        })[];
        recentCheckIns: ({
            member: {
                name: string;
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
        })[];
        upcomingTrials: ({
            slot: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                isActive: boolean;
                gymId: string;
                dayOfWeek: number;
                startTime: string;
                endTime: string;
                capacity: number;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.TrialStatus;
            gymId: string;
            notes: string | null;
            enquiryId: string | null;
            slotId: string;
            bookingDate: string;
            guestName: string;
            guestPhone: string;
        })[];
        notifications: {
            id: string;
            createdAt: Date;
            data: import("@prisma/client/runtime/library").JsonValue | null;
            gymId: string | null;
            userId: string;
            type: string;
            title: string;
            body: string;
            readAt: Date | null;
        }[];
    }>;
    analytics(tenant: TenantContext, days?: string): Promise<{
        periodDays: number;
        collections: number;
        paymentCount: number;
        outstandingDues: number;
        membershipSales: number;
        totalMembers: number;
        activeMembers: number;
        renewalRate: number;
        trialShowUpRate: number;
        leadConversionRate: number;
        attendanceCount: number;
        paymentMethods: {
            method: import(".prisma/client").$Enums.PaymentMethod;
            amount: number;
            count: number;
        }[];
    }>;
    exportPayments(tenant: TenantContext): Promise<string>;
}
