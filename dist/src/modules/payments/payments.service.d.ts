import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateRazorpayOrderDto, ListPaymentsQueryDto, RecordPaymentDto } from './dto/payments.dto';
export declare class PaymentsService {
    private prisma;
    private audit;
    constructor(prisma: PrismaService, audit: AuditService);
    private getIndianFinancialYear;
    findAll(gymId: string, query: ListPaymentsQueryDto): Promise<{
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
            transactionRef: string | null;
            paidAt: Date;
            notes: string | null;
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
    recordPayment(gymId: string, dto: RecordPaymentDto, actorGymUserId: string, actorUserId: string): Promise<{
        invoice: any;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.PaymentStatus;
        gymId: string;
        amount: number;
        memberId: string;
        transactionRef: string | null;
        paidAt: Date;
        notes: string | null;
        method: import(".prisma/client").$Enums.PaymentMethod;
        razorpayOrderId: string | null;
        razorpayPaymentId: string | null;
        idempotencyKey: string | null;
        subscriptionId: string | null;
        recordedById: string | null;
    }>;
    createRazorpayOrder(gymId: string, dto: CreateRazorpayOrderDto): Promise<{
        orderId: any;
        amount: any;
        currency: any;
        keyId: string;
    }>;
    handleRazorpayWebhook(rawBody: string, signature: string): Promise<{
        ignored: boolean;
        received?: undefined;
    } | {
        received: boolean;
        ignored?: undefined;
    }>;
    listInvoices(gymId: string): Promise<({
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
        notes: string | null;
        issuedAt: Date;
    })[]>;
    generateInvoicePdf(gymId: string, invoiceId: string): Promise<Buffer>;
}
