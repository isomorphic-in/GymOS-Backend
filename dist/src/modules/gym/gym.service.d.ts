import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CommitImportDto, InviteStaffDto, UpdateGymProfileDto, UpdateGymSettingsDto } from './dto/gym.dto';
export declare class GymService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    getGymProfile(gymId: string): Promise<{
        settings: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            currency: string;
            timezone: string;
            gstEnabled: boolean;
            gstRate: number;
            invoicePrefix: string;
            razorpayKeyId: string | null;
            razorpayKeySecret: string | null;
            razorpayWebhookSec: string | null;
            otpLoginEnabled: boolean;
            ownerSummaryTime: string;
            gymId: string;
        } | null;
        saasPlan: {
            id: string;
            code: string;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            monthlyPrice: number;
            annualPrice: number;
            maxMembers: number;
            maxStaff: number;
            features: import("@prisma/client/runtime/library").JsonValue;
            isActive: boolean;
        } | null;
        whatsappConn: {
            phoneNumberId: string | null;
            isConnected: boolean;
            autoWelcome: boolean;
            autoTrialRemind: boolean;
            autoReceipt: boolean;
            autoRenewal: boolean;
            autoWinBack: boolean;
            autoOwnerSummary: boolean;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string | null;
        deletedAt: Date | null;
        slug: string;
        qrDisplayToken: string;
        logoUrl: string | null;
        address: string | null;
        city: string | null;
        state: string | null;
        pincode: string | null;
        gstin: string | null;
        stateCode: string | null;
        openingHours: import("@prisma/client/runtime/library").JsonValue | null;
        weeklyHolidays: string[];
        status: import(".prisma/client").$Enums.GymStatus;
        saasPlanId: string | null;
        saasExpiresAt: Date | null;
        onboardingStep: number;
        onboardingDone: boolean;
        parentGymId: string | null;
    }>;
    updateGymProfile(gymId: string, dto: UpdateGymProfileDto, actorId: string): Promise<{
        settings: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            currency: string;
            timezone: string;
            gstEnabled: boolean;
            gstRate: number;
            invoicePrefix: string;
            razorpayKeyId: string | null;
            razorpayKeySecret: string | null;
            razorpayWebhookSec: string | null;
            otpLoginEnabled: boolean;
            ownerSummaryTime: string;
            gymId: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string | null;
        deletedAt: Date | null;
        slug: string;
        qrDisplayToken: string;
        logoUrl: string | null;
        address: string | null;
        city: string | null;
        state: string | null;
        pincode: string | null;
        gstin: string | null;
        stateCode: string | null;
        openingHours: import("@prisma/client/runtime/library").JsonValue | null;
        weeklyHolidays: string[];
        status: import(".prisma/client").$Enums.GymStatus;
        saasPlanId: string | null;
        saasExpiresAt: Date | null;
        onboardingStep: number;
        onboardingDone: boolean;
        parentGymId: string | null;
    }>;
    updateSettings(gymId: string, dto: UpdateGymSettingsDto, actorId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        currency: string;
        timezone: string;
        gstEnabled: boolean;
        gstRate: number;
        invoicePrefix: string;
        razorpayKeyId: string | null;
        razorpayKeySecret: string | null;
        razorpayWebhookSec: string | null;
        otpLoginEnabled: boolean;
        ownerSummaryTime: string;
        gymId: string;
    }>;
    getOnboardingChecklist(gymId: string): Promise<{
        onboardingStep: number;
        onboardingDone: boolean;
        qrDisplayToken: string;
        checklist: ({
            key: string;
            label: string;
            completed: boolean;
            optional?: undefined;
        } | {
            key: string;
            label: string;
            completed: boolean;
            optional: boolean;
        })[];
    }>;
    getStaff(gymId: string): Promise<{
        gymUserId: string;
        userId: string;
        name: string;
        email: string | null;
        phone: string | null;
        roleCode: import(".prisma/client").$Enums.RoleCode;
        roleName: string;
        isActive: boolean;
        lastLoginAt: Date | null;
    }[]>;
    inviteStaff(gymId: string, dto: InviteStaffDto, actorId: string): Promise<{
        gymUserId: string;
        userId: string;
        name: string;
        phone: string | null;
        email: string | null;
        roleCode: import(".prisma/client").$Enums.RoleCode;
        roleName: string;
        tempPassword: string | undefined;
    }>;
    toggleStaffStatus(gymId: string, gymUserId: string, isActive: boolean): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        roleId: string;
        isActive: boolean;
        gymId: string;
        userId: string;
        invitedAt: Date;
        joinedAt: Date | null;
    }>;
    getImportTemplateCsv(): string;
    previewImportFile(gymId: string, file: Express.Multer.File): Promise<{
        totalRows: number;
        headers: string[];
        autoMapping: Record<string, string | null>;
        preview: {
            rowNumber: number;
            raw: Record<string, any>;
            valid: boolean;
            isDuplicate: boolean;
            errors: string[];
        }[];
        rows: Record<string, any>[];
    }>;
    commitImport(gymId: string, dto: CommitImportDto, actorId: string): Promise<{
        imported: number;
        skippedDuplicates: number;
        failed: number;
        errors: {
            row: number;
            reason: string;
        }[];
    }>;
    private detectColumnMapping;
}
