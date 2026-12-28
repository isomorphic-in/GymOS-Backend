import { MemberStatus, PaymentMethod } from '@prisma/client';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';
export declare class ListMembersQueryDto extends PaginationQueryDto {
    status?: MemberStatus;
    trainerId?: string;
}
export declare class CreateMemberDto {
    name: string;
    phone: string;
    email?: string;
    address?: string;
    emergencyContact?: string;
    gender?: string;
    trainerId?: string;
    planId?: string;
    discount?: number;
    paymentMethod?: PaymentMethod;
    amountPaid?: number;
    createAppLogin?: boolean;
}
export declare class UpdateMemberDto {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    emergencyContact?: string;
    trainerId?: string;
    status?: MemberStatus;
    whatsappConsent?: boolean;
}
export declare class RenewMembershipDto {
    planId: string;
    discount?: number;
    paymentMethod: PaymentMethod;
    amountPaid?: number;
    transactionRef?: string;
}
