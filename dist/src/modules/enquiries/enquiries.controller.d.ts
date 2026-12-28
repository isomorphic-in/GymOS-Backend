import { EnquiriesService } from './enquiries.service';
import { CreateEnquiryDto, ListEnquiriesQueryDto, LogFollowUpDto, UpdateEnquiryDto } from './dto/enquiries.dto';
import { TenantContext } from '../../common/decorators/current-user.decorator';
export declare class EnquiriesController {
    private readonly enquiriesService;
    constructor(enquiriesService: EnquiriesService);
    findAll(tenant: TenantContext, query: ListEnquiriesQueryDto): Promise<{
        items: ({
            followups: {
                id: string;
                createdAt: Date;
                gymId: string;
                notes: string | null;
                nextFollowUpAt: Date | null;
                channel: string;
                outcome: string;
                completedAt: Date;
                enquiryId: string;
                staffId: string | null;
            }[];
            assignedTo: ({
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
        } & {
            id: string;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            email: string | null;
            phone: string;
            deletedAt: Date | null;
            gymId: string;
            notes: string | null;
            stage: import(".prisma/client").$Enums.EnquiryStage;
            source: import(".prisma/client").$Enums.EnquirySource;
            assignedToId: string | null;
            nextFollowUpAt: Date | null;
            score: number;
            lastContactAt: Date | null;
            convertedMemberId: string | null;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getQueue(tenant: TenantContext): Promise<({
        followups: {
            id: string;
            createdAt: Date;
            gymId: string;
            notes: string | null;
            nextFollowUpAt: Date | null;
            channel: string;
            outcome: string;
            completedAt: Date;
            enquiryId: string;
            staffId: string | null;
        }[];
        assignedTo: ({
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
    } & {
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        gymId: string;
        notes: string | null;
        stage: import(".prisma/client").$Enums.EnquiryStage;
        source: import(".prisma/client").$Enums.EnquirySource;
        assignedToId: string | null;
        nextFollowUpAt: Date | null;
        score: number;
        lastContactAt: Date | null;
        convertedMemberId: string | null;
    })[]>;
    create(tenant: TenantContext, dto: CreateEnquiryDto): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        gymId: string;
        notes: string | null;
        stage: import(".prisma/client").$Enums.EnquiryStage;
        source: import(".prisma/client").$Enums.EnquirySource;
        assignedToId: string | null;
        nextFollowUpAt: Date | null;
        score: number;
        lastContactAt: Date | null;
        convertedMemberId: string | null;
    }>;
    update(tenant: TenantContext, id: string, dto: UpdateEnquiryDto): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        updatedAt: Date;
        email: string | null;
        phone: string;
        deletedAt: Date | null;
        gymId: string;
        notes: string | null;
        stage: import(".prisma/client").$Enums.EnquiryStage;
        source: import(".prisma/client").$Enums.EnquirySource;
        assignedToId: string | null;
        nextFollowUpAt: Date | null;
        score: number;
        lastContactAt: Date | null;
        convertedMemberId: string | null;
    }>;
    logFollowUp(tenant: TenantContext, id: string, dto: LogFollowUpDto): Promise<{
        followup: {
            id: string;
            createdAt: Date;
            gymId: string;
            notes: string | null;
            nextFollowUpAt: Date | null;
            channel: string;
            outcome: string;
            completedAt: Date;
            enquiryId: string;
            staffId: string | null;
        };
        enquiry: {
            id: string;
            createdAt: Date;
            name: string;
            updatedAt: Date;
            email: string | null;
            phone: string;
            deletedAt: Date | null;
            gymId: string;
            notes: string | null;
            stage: import(".prisma/client").$Enums.EnquiryStage;
            source: import(".prisma/client").$Enums.EnquirySource;
            assignedToId: string | null;
            nextFollowUpAt: Date | null;
            score: number;
            lastContactAt: Date | null;
            convertedMemberId: string | null;
        };
    }>;
}
