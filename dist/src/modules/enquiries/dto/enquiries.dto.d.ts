import { EnquirySource, EnquiryStage } from '@prisma/client';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';
export declare class ListEnquiriesQueryDto extends PaginationQueryDto {
    stage?: EnquiryStage;
    source?: EnquirySource;
}
export declare class CreateEnquiryDto {
    name: string;
    phone: string;
    email?: string;
    source?: EnquirySource;
    assignedToId?: string;
    notes?: string;
    nextFollowUpAt?: string;
    score?: number;
}
export declare class UpdateEnquiryDto {
    stage?: EnquiryStage;
    score?: number;
    assignedToId?: string;
    notes?: string;
    nextFollowUpAt?: string;
}
export declare class LogFollowUpDto {
    channel?: string;
    outcome: string;
    notes?: string;
    nextFollowUpAt?: string;
    newStage?: EnquiryStage;
}
