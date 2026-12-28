import { PlanType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export declare class CreateWorkoutTemplateDto {
    name: string;
    goal?: string;
    level?: string;
    days: any[];
}
export declare class CreateDietTemplateDto {
    name: string;
    goal?: string;
    totalKcal?: number;
    meals: any[];
}
export declare class AssignMemberPlanDto {
    memberIds: string[];
    type: PlanType;
    templateId?: string;
    title: string;
    customContent: any;
}
export declare class FitnessService {
    private prisma;
    constructor(prisma: PrismaService);
    listWorkoutTemplates(gymId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        days: import("@prisma/client/runtime/library").JsonValue;
        goal: string | null;
        level: string | null;
    }[]>;
    createWorkoutTemplate(gymId: string, dto: CreateWorkoutTemplateDto): import(".prisma/client").Prisma.Prisma__WorkoutTemplateClient<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        days: import("@prisma/client/runtime/library").JsonValue;
        goal: string | null;
        level: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    listDietTemplates(gymId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        goal: string | null;
        totalKcal: number | null;
        meals: import("@prisma/client/runtime/library").JsonValue;
    }[]>;
    createDietTemplate(gymId: string, dto: CreateDietTemplateDto): import(".prisma/client").Prisma.Prisma__DietTemplateClient<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        gymId: string;
        goal: string | null;
        totalKcal: number | null;
        meals: import("@prisma/client/runtime/library").JsonValue;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    assignPlans(gymId: string, dto: AssignMemberPlanDto): Promise<any[]>;
    getMemberPlans(gymId: string, memberId: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    customizeMemberPlan(gymId: string, planId: string, customContent: any, title?: string): Promise<{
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
