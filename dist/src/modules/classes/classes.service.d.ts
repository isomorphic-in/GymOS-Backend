import { PrismaService } from '../../prisma/prisma.service';
export declare class CreateClassDto {
    title: string;
    description?: string;
    trainerId?: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    capacity: number;
}
export declare class BookClassDto {
    memberId: string;
    sessionDate: string;
}
export declare class ClassesService {
    private prisma;
    constructor(prisma: PrismaService);
    listClasses(gymId: string): import(".prisma/client").Prisma.PrismaPromise<({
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
    createClass(gymId: string, dto: CreateClassDto): import(".prisma/client").Prisma.Prisma__GymClassClient<{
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
    bookClass(gymId: string, classId: string, dto: BookClassDto): Promise<{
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
    cancelBooking(gymId: string, bookingId: string): Promise<{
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
    markAttendance(gymId: string, bookingId: string): Promise<{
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
    listSessionBookings(gymId: string, classId: string, sessionDate: string): import(".prisma/client").Prisma.PrismaPromise<({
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
}
