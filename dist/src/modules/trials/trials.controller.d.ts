import { BookTrialDto, CreateTrialSlotDto, TrialsService, UpdateTrialStatusDto } from './trials.service';
import { TenantContext } from '../../common/decorators/current-user.decorator';
export declare class TrialsController {
    private readonly trialsService;
    constructor(trialsService: TrialsService);
    listSlots(tenant: TenantContext): import(".prisma/client").Prisma.PrismaPromise<{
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
    createSlot(tenant: TenantContext, dto: CreateTrialSlotDto): import(".prisma/client").Prisma.Prisma__TrialSlotClient<{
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
    listBookings(tenant: TenantContext, date?: string): import(".prisma/client").Prisma.PrismaPromise<({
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
    book(tenant: TenantContext, dto: BookTrialDto): Promise<{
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
    update(tenant: TenantContext, id: string, dto: UpdateTrialStatusDto): Promise<{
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
