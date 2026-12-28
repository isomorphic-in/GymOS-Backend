import { AssignMemberPlanDto, CreateDietTemplateDto, CreateWorkoutTemplateDto, FitnessService } from './fitness.service';
import { TenantContext } from '../../common/decorators/current-user.decorator';
export declare class FitnessController {
    private readonly fitnessService;
    constructor(fitnessService: FitnessService);
    listWorkouts(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        days: import("@prisma/client/runtime/library").JsonValue;
        goal: string | null;
        level: string | null;
    }[]>;
    createWorkout(tenant: TenantContext, dto: CreateWorkoutTemplateDto): import(".prisma/client").Prisma.Prisma__WorkoutTemplateClient<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        days: import("@prisma/client/runtime/library").JsonValue;
        goal: string | null;
        level: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    listDiets(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        goal: string | null;
        totalKcal: number | null;
        meals: import("@prisma/client/runtime/library").JsonValue;
    }[]>;
    createDiet(tenant: TenantContext, dto: CreateDietTemplateDto): import(".prisma/client").Prisma.Prisma__DietTemplateClient<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        goal: string | null;
        totalKcal: number | null;
        meals: import("@prisma/client/runtime/library").JsonValue;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    assign(tenant: TenantContext, dto: AssignMemberPlanDto): Promise<any[]>;
    memberPlans(tenant: TenantContext, memberId: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    }[]>;
    customize(tenant: TenantContext, planId: string, body: {
        title?: string;
        customContent: any;
    }): Promise<{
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
    }>;
}
