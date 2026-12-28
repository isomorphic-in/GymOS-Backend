import { CreatePlanDto, PlansService, UpdatePlanDto } from './plans.service';
import { TenantContext } from '../../common/decorators/current-user.decorator';
export declare class PlansController {
    private readonly plansService;
    constructor(plansService: PlansService);
    findAll(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<{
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
    create(tenant: TenantContext, dto: CreatePlanDto): import(".prisma/client").Prisma.Prisma__MembershipPlanClient<{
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
    update(tenant: TenantContext, id: string, dto: UpdatePlanDto): Promise<{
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
    remove(tenant: TenantContext, id: string): Promise<{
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
