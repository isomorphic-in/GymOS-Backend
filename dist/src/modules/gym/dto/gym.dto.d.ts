import { RoleCode } from '@prisma/client';
export declare class UpdateGymProfileDto {
    name?: string;
    logoUrl?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    phone?: string;
    email?: string;
    gstin?: string;
    stateCode?: string;
    openingHours?: Record<string, any>;
    weeklyHolidays?: string[];
    onboardingStep?: number;
    onboardingDone?: boolean;
}
export declare class UpdateGymSettingsDto {
    gstEnabled?: boolean;
    gstRate?: number;
    invoicePrefix?: string;
    razorpayKeyId?: string;
    razorpayKeySecret?: string;
    razorpayWebhookSec?: string;
    otpLoginEnabled?: boolean;
    ownerSummaryTime?: string;
}
export declare class InviteStaffDto {
    name: string;
    phone: string;
    email?: string;
    roleCode: RoleCode;
    tempPassword?: string;
}
export declare class CommitImportDto {
    mapping: Record<string, string>;
    rows: Record<string, any>[];
    skipDuplicates?: boolean;
}
