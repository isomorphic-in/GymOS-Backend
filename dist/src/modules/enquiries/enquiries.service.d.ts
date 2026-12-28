import { PrismaService } from '../../prisma/prisma.service';
import { CreateEnquiryDto, ListEnquiriesQueryDto, LogFollowUpDto, UpdateEnquiryDto } from './dto/enquiries.dto';
export declare class EnquiriesService {
    private prisma;
    constructor(prisma: PrismaService);
    private computeInitialScore;
    findAll(gymId: string, query: ListEnquiriesQueryDto): Promise<{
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
    create(gymId: string, dto: CreateEnquiryDto): Promise<{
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
    update(gymId: string, id: string, dto: UpdateEnquiryDto): Promise<{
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
    getFollowUpQueue(gymId: string): Promise<({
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
    logFollowUp(gymId: string, enquiryId: string, staffId: string, dto: LogFollowUpDto): Promise<{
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
