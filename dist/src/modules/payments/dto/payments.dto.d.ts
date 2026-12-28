import { PaymentMethod } from '@prisma/client';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';
export declare class RecordPaymentDto {
    memberId: string;
    subscriptionId?: string;
    amount: number;
    method: PaymentMethod;
    transactionRef?: string;
    idempotencyKey?: string;
    notes?: string;
    generateInvoice?: boolean;
    customerStateCode?: string;
}
export declare class CreateRazorpayOrderDto {
    memberId: string;
    amount: number;
    subscriptionId?: string;
}
export declare class ListPaymentsQueryDto extends PaginationQueryDto {
    method?: PaymentMethod;
    memberId?: string;
}
