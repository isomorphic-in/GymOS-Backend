import { PrismaService } from '../../prisma/prisma.service';
export declare class CreatePlanDto {
    name: string;
    description?: string;
    durationDays: number;
    price: number;
    setupFee?: number;
    isActive?: boolean;
}
export declare class UpdatePlanDto {
    name?: string;
    description?: string;
    durationDays?: number;
    price?: number;
    setupFee?: number;
    isActive?: boolean;
}
export declare class PlansService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(gymId: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    }[]>;
    create(gymId: string, dto: CreatePlanDto): import(".prisma/client").Prisma.Prisma__MembershipPlanClient<{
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
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    update(gymId: string, id: string, dto: UpdatePlanDto): Promise<{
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
    }>;
    remove(gymId: string, id: string): Promise<{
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
    }>;
}
