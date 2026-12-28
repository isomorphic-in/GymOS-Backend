import { BookClassDto, ClassesService, CreateClassDto } from './classes.service';
import { TenantContext } from '../../common/decorators/current-user.decorator';
export declare class ClassesController {
    private readonly classesService;
    constructor(classesService: ClassesService);
    list(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<({
        _count: {
            bookings: number;
        };
        trainer: ({
            user: {
                id: string;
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
    } & {
        id: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        gymId: string;
        trainerId: string | null;
        title: string;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        capacity: number;
    })[]>;
    create(tenant: TenantContext, dto: CreateClassDto): import(".prisma/client").Prisma.Prisma__GymClassClient<{
        id: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        gymId: string;
        trainerId: string | null;
        title: string;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        capacity: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    book(tenant: TenantContext, id: string, dto: BookClassDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ClassBookingStatus;
        gymId: string;
        memberId: string;
        sessionDate: string;
        classId: string;
        position: number;
    }>;
    bookings(tenant: TenantContext, id: string, sessionDate: string): import(".prisma/client").Prisma.PrismaPromise<({
        member: {
            id: string;
            name: string;
            phone: string;
            memberCode: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ClassBookingStatus;
        gymId: string;
        memberId: string;
        sessionDate: string;
        classId: string;
        position: number;
    })[]>;
    cancel(tenant: TenantContext, bookingId: string): Promise<{
        cancelled: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.ClassBookingStatus;
            gymId: string;
            memberId: string;
            sessionDate: string;
            classId: string;
            position: number;
        };
        promoted: any;
    }>;
    attend(tenant: TenantContext, bookingId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ClassBookingStatus;
        gymId: string;
        memberId: string;
        sessionDate: string;
        classId: string;
        position: number;
    }>;
}
