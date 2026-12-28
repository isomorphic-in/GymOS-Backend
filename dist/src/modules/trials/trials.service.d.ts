import { TrialStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
export declare class CreateTrialSlotDto {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    capacity: number;
}
export declare class BookTrialDto {
    slotId: string;
    bookingDate: string;
    guestName: string;
    guestPhone: string;
    enquiryId?: string;
    notes?: string;
}
export declare class UpdateTrialStatusDto {
    status: TrialStatus;
    newSlotId?: string;
    newBookingDate?: string;
}
export declare class TrialsService {
    private prisma;
    constructor(prisma: PrismaService);
    listSlots(gymId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        gymId: string;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        capacity: number;
    }[]>;
    createSlot(gymId: string, dto: CreateTrialSlotDto): import(".prisma/client").Prisma.Prisma__TrialSlotClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        gymId: string;
        dayOfWeek: number;
        startTime: string;
        endTime: string;
        capacity: number;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    listBookings(gymId: string, date?: string): import(".prisma/client").Prisma.PrismaPromise<({
        enquiry: {
            id: string;
            name: string;
            score: number;
        } | null;
        slot: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            gymId: string;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            capacity: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TrialStatus;
        gymId: string;
        notes: string | null;
        enquiryId: string | null;
        slotId: string;
        bookingDate: string;
        guestName: string;
        guestPhone: string;
    })[]>;
    bookTrial(gymId: string, dto: BookTrialDto): Promise<{
        slot: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            gymId: string;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            capacity: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TrialStatus;
        gymId: string;
        notes: string | null;
        enquiryId: string | null;
        slotId: string;
        bookingDate: string;
        guestName: string;
        guestPhone: string;
    }>;
    updateStatus(gymId: string, id: string, dto: UpdateTrialStatusDto): Promise<{
        slot: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            gymId: string;
            dayOfWeek: number;
            startTime: string;
            endTime: string;
            capacity: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TrialStatus;
        gymId: string;
        notes: string | null;
        enquiryId: string | null;
        slotId: string;
        bookingDate: string;
        guestName: string;
        guestPhone: string;
    }>;
}
