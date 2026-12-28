import { Request, Response } from 'express';
import { PaymentsService } from './payments.service';
import { CreateRazorpayOrderDto, ListPaymentsQueryDto, RecordPaymentDto } from './dto/payments.dto';
import { AuthUser, TenantContext } from '../../common/decorators/current-user.decorator';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    findAll(tenant: TenantContext, query: ListPaymentsQueryDto): Promise<{
        items: ({
            member: {
                id: string;
                name: string;
                phone: string;
                memberCode: string;
            };
            invoice: {
                id: string;
                invoiceNumber: string;
                totalAmount: number;
            } | null;
            recordedBy: ({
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
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            gymId: string;
            amount: number;
            memberId: string;
            notes: string | null;
            transactionRef: string | null;
            paidAt: Date;
            method: import(".prisma/client").$Enums.PaymentMethod;
            razorpayOrderId: string | null;
            razorpayPaymentId: string | null;
            idempotencyKey: string | null;
            subscriptionId: string | null;
            recordedById: string | null;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    record(tenant: TenantContext, user: AuthUser, dto: RecordPaymentDto): Promise<{
        invoice: any;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.PaymentStatus;
        gymId: string;
        amount: number;
        memberId: string;
        notes: string | null;
        transactionRef: string | null;
        paidAt: Date;
        method: import(".prisma/client").$Enums.PaymentMethod;
        razorpayOrderId: string | null;
        razorpayPaymentId: string | null;
        idempotencyKey: string | null;
        subscriptionId: string | null;
        recordedById: string | null;
    }>;
    createRazorpayOrder(tenant: TenantContext, dto: CreateRazorpayOrderDto): Promise<{
        orderId: any;
        amount: any;
        currency: any;
        keyId: string;
    }>;
    razorpayWebhook(req: Request & {
        rawBody?: Buffer;
    }, signature: string): Promise<{
        ignored: boolean;
        received?: undefined;
    } | {
        received: boolean;
        ignored?: undefined;
    }>;
    listInvoices(tenant: TenantContext): Promise<({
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
        status: import(".prisma/client").$Enums.InvoiceStatus;
        gymId: string;
        memberId: string;
        notes: string | null;
        paymentId: string | null;
        invoiceNumber: string;
        financialYear: string;
        sequenceNumber: number;
        customerName: string;
        customerPhone: string | null;
        customerAddress: string | null;
        customerGstin: string | null;
        gymGstin: string | null;
        taxableAmount: number;
        cgstRate: number;
        cgstAmount: number;
        sgstRate: number;
        sgstAmount: number;
        igstRate: number;
        igstAmount: number;
        totalAmount: number;
        parentInvoiceId: string | null;
        issuedAt: Date;
    })[]>;
    downloadInvoicePdf(tenant: TenantContext, id: string, res: Response): Promise<void>;
}
