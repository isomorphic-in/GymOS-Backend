import { GymStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
export declare class SuperAdminCreateGymDto {
    gymName: string;
    ownerName: string;
    ownerEmail: string;
    ownerPhone: string;
    ownerPassword: string;
    city?: string;
    saasPlanId?: string;
}
export declare class SuperAdminUpdateGymDto {
    name?: string;
    status?: GymStatus;
    saasPlanId?: string;
    city?: string;
}
export declare class CreateSaasPlanDto {
    code: string;
    name: string;
    monthlyPrice: number;
    annualPrice: number;
    maxMembers: number;
    maxStaff: number;
}
export declare class SuperAdminService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    getPlatformStats(): Promise<{
        totalGyms: number;
        activeGyms: number;
        suspendedGyms: number;
        totalMembers: number;
        totalUsers: number;
        estimatedMrr: number;
        totalProcessedVolume: number;
        recentAuditLogs: {
            id: string;
            createdAt: Date;
            gymId: string | null;
            actorId: string | null;
            actorEmail: string | null;
            action: string;
            entity: string;
            entityId: string | null;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            ipAddress: string | null;
        }[];
    }>;
    listGyms(): import(".prisma/client").Prisma.PrismaPromise<({
        _count: {
            members: number;
            payments: number;
            gymUsers: number;
        };
        gymUsers: ({
            user: {
                id: string;
                name: string;
                email: string | null;
                phone: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            roleId: string;
            isActive: boolean;
            gymId: string;
            userId: string;
            invitedAt: Date;
            joinedAt: Date | null;
        })[];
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
    })[]>;
    createGymWithOwner(dto: SuperAdminCreateGymDto, actorId: string): Promise<{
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
    updateGym(gymId: string, dto: SuperAdminUpdateGymDto, actorId: string): Promise<{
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
    resetOwnerPassword(gymId: string, newPassword: string, actorId: string): Promise<{
        reset: boolean;
        ownerEmail: string | null;
    }>;
    listSaasPlans(): import(".prisma/client").Prisma.PrismaPromise<{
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
    }[]>;
    createSaasPlan(dto: CreateSaasPlanDto): import(".prisma/client").Prisma.Prisma__SaasPlanClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    listAuditLogs(): import(".prisma/client").Prisma.PrismaPromise<({
        gym: {
            name: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        gymId: string | null;
        actorId: string | null;
        actorEmail: string | null;
        action: string;
        entity: string;
        entityId: string | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        ipAddress: string | null;
    })[]>;
    listPlatformEnquiries(): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        phone: string;
        city: string | null;
        status: string;
        gymName: string;
        ownerName: string;
        notes: string | null;
        createdGymId: string | null;
    }[]>;
    approveEnquiry(enquiryId: string, dto: SuperAdminCreateGymDto, actorId: string, appDownloadUrl?: string): Promise<{
        gym: {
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
        };
        credentials: {
            email: string;
            phone: string;
            password: string;
        };
        appDownloadUrl: string;
        appQrDataUrl: string;
    }>;
    updateEnquiryStatus(enquiryId: string, status: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        phone: string;
        city: string | null;
        status: string;
        gymName: string;
        ownerName: string;
        notes: string | null;
        createdGymId: string | null;
    }>;
    getAppDownloadQr(url?: string): Promise<{
        url: string;
        qrDataUrl: string;
    }>;
}
