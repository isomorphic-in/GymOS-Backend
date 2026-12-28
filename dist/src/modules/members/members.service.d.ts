import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateMemberDto, ListMembersQueryDto, RenewMembershipDto, UpdateMemberDto } from './dto/members.dto';
export declare class MembersService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    findAll(gymId: string, query: ListMembersQueryDto): Promise<{
        items: {
            trainerName: string | null;
            currentPlanName: string;
            subscriptions: ({
                plan: {
                    id: string;
                    name: string;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: import(".prisma/client").$Enums.MemberStatus;
                gymId: string;
                startDate: Date;
                endDate: Date;
                amount: number;
                discount: number;
                netAmount: number;
                frozenAt: Date | null;
                freezeDays: number;
                memberId: string;
                planId: string;
            })[];
            trainer: ({
                user: {
                    name: string;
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
            }) | null;
            id: string;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            email: string | null;
            phone: string;
            deletedAt: Date | null;
            address: string | null;
            status: import(".prisma/client").$Enums.MemberStatus;
            gymId: string;
            gymUserId: string | null;
            trainerId: string | null;
            memberCode: string;
            photoUrl: string | null;
            emergencyContact: string | null;
            gender: string | null;
            dateOfBirth: Date | null;
            joinDate: Date;
            currentPlanEnd: Date | null;
            outstandingDues: number;
            lastCheckInAt: Date | null;
            whatsappConsent: boolean;
            referralCode: string | null;
        }[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(gymId: string, id: string): Promise<{
        payments: ({
            invoice: {
                id: string;
                invoiceNumber: string;
            } | null;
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
        attendance: {
            id: string;
            createdAt: Date;
            gymId: string;
            memberId: string;
            checkInAt: Date;
            method: string;
            checkInDate: string;
            qrNonce: string | null;
        }[];
        subscriptions: ({
            plan: {
                id: string;
                description: string | null;
                createdAt: Date;
                name: string;
                updatedAt: Date;
                isActive: boolean;
                deletedAt: Date | null;
                gymId: string;
                durationDays: number;
                price: number;
                setupFee: number;
                isDefault: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MemberStatus;
            gymId: string;
            startDate: Date;
            endDate: Date;
            amount: number;
            discount: number;
            netAmount: number;
            frozenAt: Date | null;
            freezeDays: number;
            memberId: string;
            planId: string;
        })[];
        memberPlans: {
            id: string;
            updatedAt: Date;
            isActive: boolean;
            gymId: string;
            memberId: string;
            type: import(".prisma/client").$Enums.PlanType;
            title: string;
            assignedAt: Date;
            workoutTemplateId: string | null;
            dietTemplateId: string | null;
            customContent: import("@prisma/client/runtime/library").JsonValue;
        }[];
        trainer: ({
            user: {
                id: string;
                name: string;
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
        }) | null;
    } & {
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        address: string | null;
        status: import(".prisma/client").$Enums.MemberStatus;
        gymId: string;
        gymUserId: string | null;
        trainerId: string | null;
        memberCode: string;
        photoUrl: string | null;
        emergencyContact: string | null;
        gender: string | null;
        dateOfBirth: Date | null;
        joinDate: Date;
        currentPlanEnd: Date | null;
        outstandingDues: number;
        lastCheckInAt: Date | null;
        whatsappConsent: boolean;
        referralCode: string | null;
    }>;
    create(gymId: string, dto: CreateMemberDto, actorGymUserId: string, actorUserId: string): Promise<{
        payments: ({
            invoice: {
                id: string;
                invoiceNumber: string;
            } | null;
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
        attendance: {
            id: string;
            createdAt: Date;
            gymId: string;
            memberId: string;
            checkInAt: Date;
            method: string;
            checkInDate: string;
            qrNonce: string | null;
        }[];
        subscriptions: ({
            plan: {
                id: string;
                description: string | null;
                createdAt: Date;
                name: string;
                updatedAt: Date;
                isActive: boolean;
                deletedAt: Date | null;
                gymId: string;
                durationDays: number;
                price: number;
                setupFee: number;
                isDefault: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MemberStatus;
            gymId: string;
            startDate: Date;
            endDate: Date;
            amount: number;
            discount: number;
            netAmount: number;
            frozenAt: Date | null;
            freezeDays: number;
            memberId: string;
            planId: string;
        })[];
        memberPlans: {
            id: string;
            updatedAt: Date;
            isActive: boolean;
            gymId: string;
            memberId: string;
            type: import(".prisma/client").$Enums.PlanType;
            title: string;
            assignedAt: Date;
            workoutTemplateId: string | null;
            dietTemplateId: string | null;
            customContent: import("@prisma/client/runtime/library").JsonValue;
        }[];
        trainer: ({
            user: {
                id: string;
                name: string;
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
        }) | null;
    } & {
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        address: string | null;
        status: import(".prisma/client").$Enums.MemberStatus;
        gymId: string;
        gymUserId: string | null;
        trainerId: string | null;
        memberCode: string;
        photoUrl: string | null;
        emergencyContact: string | null;
        gender: string | null;
        dateOfBirth: Date | null;
        joinDate: Date;
        currentPlanEnd: Date | null;
        outstandingDues: number;
        lastCheckInAt: Date | null;
        whatsappConsent: boolean;
        referralCode: string | null;
    }>;
    update(gymId: string, id: string, dto: UpdateMemberDto, actorUserId: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        address: string | null;
        status: import(".prisma/client").$Enums.MemberStatus;
        gymId: string;
        gymUserId: string | null;
        trainerId: string | null;
        memberCode: string;
        photoUrl: string | null;
        emergencyContact: string | null;
        gender: string | null;
        dateOfBirth: Date | null;
        joinDate: Date;
        currentPlanEnd: Date | null;
        outstandingDues: number;
        lastCheckInAt: Date | null;
        whatsappConsent: boolean;
        referralCode: string | null;
    }>;
    renew(gymId: string, memberId: string, dto: RenewMembershipDto, actorGymUserId: string, actorUserId: string): Promise<{
        subscription: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MemberStatus;
            gymId: string;
            startDate: Date;
            endDate: Date;
            amount: number;
            discount: number;
            netAmount: number;
            frozenAt: Date | null;
            freezeDays: number;
            memberId: string;
            planId: string;
        };
        member: {
            id: string;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            email: string | null;
            phone: string;
            deletedAt: Date | null;
            address: string | null;
            status: import(".prisma/client").$Enums.MemberStatus;
            gymId: string;
            gymUserId: string | null;
            trainerId: string | null;
            memberCode: string;
            photoUrl: string | null;
            emergencyContact: string | null;
            gender: string | null;
            dateOfBirth: Date | null;
            joinDate: Date;
            currentPlanEnd: Date | null;
            outstandingDues: number;
            lastCheckInAt: Date | null;
            whatsappConsent: boolean;
            referralCode: string | null;
        };
    }>;
    getAtRiskMembers(gymId: string, days?: number): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        address: string | null;
        status: import(".prisma/client").$Enums.MemberStatus;
        gymId: string;
        gymUserId: string | null;
        trainerId: string | null;
        memberCode: string;
        photoUrl: string | null;
        emergencyContact: string | null;
        gender: string | null;
        dateOfBirth: Date | null;
        joinDate: Date;
        currentPlanEnd: Date | null;
        outstandingDues: number;
        lastCheckInAt: Date | null;
        whatsappConsent: boolean;
        referralCode: string | null;
    }[]>;
    getRenewalsDue(gymId: string, withinDays?: number): Promise<({
        subscriptions: ({
            plan: {
                id: string;
                description: string | null;
                createdAt: Date;
                name: string;
                updatedAt: Date;
                isActive: boolean;
                deletedAt: Date | null;
                gymId: string;
                durationDays: number;
                price: number;
                setupFee: number;
                isDefault: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.MemberStatus;
            gymId: string;
            startDate: Date;
            endDate: Date;
            amount: number;
            discount: number;
            netAmount: number;
            frozenAt: Date | null;
            freezeDays: number;
            memberId: string;
            planId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        address: string | null;
        status: import(".prisma/client").$Enums.MemberStatus;
        gymId: string;
        gymUserId: string | null;
        trainerId: string | null;
        memberCode: string;
        photoUrl: string | null;
        emergencyContact: string | null;
        gender: string | null;
        dateOfBirth: Date | null;
        joinDate: Date;
        currentPlanEnd: Date | null;
        outstandingDues: number;
        lastCheckInAt: Date | null;
        whatsappConsent: boolean;
        referralCode: string | null;
    })[]>;
}
