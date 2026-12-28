"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("crypto"));
const pdfkit_1 = __importDefault(require("pdfkit"));
const prisma_service_1 = require("../../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
let PaymentsService = class PaymentsService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    getIndianFinancialYear(date = new Date()) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const startYear = month >= 4 ? year : year - 1;
        const endShort = String((startYear + 1) % 100).padStart(2, '0');
        return `${startYear}-${endShort}`;
    }
    async findAll(gymId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const skip = (page - 1) * limit;
        const where = {
            gymId,
            ...(query.method ? { method: query.method } : {}),
            ...(query.memberId ? { memberId: query.memberId } : {}),
            ...(query.search
                ? {
                    OR: [
                        { transactionRef: { contains: query.search, mode: 'insensitive' } },
                        { member: { name: { contains: query.search, mode: 'insensitive' } } },
                        { member: { phone: { contains: query.search, mode: 'insensitive' } } },
                    ],
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.payment.findMany({
                where,
                include: {
                    member: { select: { id: true, name: true, phone: true, memberCode: true } },
                    recordedBy: { include: { user: { select: { name: true } } } },
                    invoice: { select: { id: true, invoiceNumber: true, totalAmount: true } },
                },
                orderBy: { paidAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.payment.count({ where }),
        ]);
        return {
            items,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async recordPayment(gymId, dto, actorGymUserId, actorUserId) {
        if (dto.idempotencyKey) {
            const existing = await this.prisma.payment.findFirst({
                where: { gymId, idempotencyKey: dto.idempotencyKey },
                include: { invoice: true },
            });
            if (existing) {
                return existing;
            }
        }
        const member = await this.prisma.member.findFirst({
            where: { id: dto.memberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
        });
        if (!member)
            throw new common_1.NotFoundException('Member not found');
        const gym = await this.prisma.gym.findUnique({
            where: { id: gymId },
            include: { settings: true },
        });
        if (!gym)
            throw new common_1.NotFoundException('Gym not found');
        const result = await this.prisma.$transaction(async (tx) => {
            const payment = await tx.payment.create({
                data: {
                    gymId,
                    memberId: member.id,
                    subscriptionId: dto.subscriptionId,
                    recordedById: actorGymUserId,
                    amount: dto.amount,
                    method: dto.method,
                    transactionRef: dto.transactionRef,
                    idempotencyKey: dto.idempotencyKey,
                    notes: dto.notes,
                    status: 'COMPLETED',
                },
            });
            if (member.outstandingDues > 0) {
                const newDues = Math.max(0, member.outstandingDues - dto.amount);
                await tx.member.update({
                    where: { id: member.id },
                    data: { outstandingDues: newDues },
                });
            }
            let invoice = null;
            if (dto.generateInvoice !== false) {
                const fy = this.getIndianFinancialYear();
                const lastInv = await tx.invoice.findFirst({
                    where: { gymId, financialYear: fy },
                    orderBy: { sequenceNumber: 'desc' },
                });
                const seq = (lastInv?.sequenceNumber ?? 0) + 1;
                const prefix = gym.settings?.invoicePrefix || 'GYM';
                const invoiceNumber = `${prefix}/${fy}/${String(seq).padStart(4, '0')}`;
                const gstEnabled = gym.settings?.gstEnabled ?? false;
                const gstRate = gstEnabled ? (gym.settings?.gstRate ?? 18) : 0;
                const isInterState = gstEnabled &&
                    dto.customerStateCode &&
                    gym.stateCode &&
                    dto.customerStateCode !== gym.stateCode;
                const taxableAmount = gstEnabled
                    ? Number((dto.amount / (1 + gstRate / 100)).toFixed(2))
                    : dto.amount;
                const totalTax = Number((dto.amount - taxableAmount).toFixed(2));
                const cgstRate = gstEnabled && !isInterState ? gstRate / 2 : 0;
                const sgstRate = gstEnabled && !isInterState ? gstRate / 2 : 0;
                const igstRate = gstEnabled && isInterState ? gstRate : 0;
                const cgstAmount = gstEnabled && !isInterState ? Number((totalTax / 2).toFixed(2)) : 0;
                const sgstAmount = gstEnabled && !isInterState ? Number((totalTax - cgstAmount).toFixed(2)) : 0;
                const igstAmount = gstEnabled && isInterState ? totalTax : 0;
                invoice = await tx.invoice.create({
                    data: {
                        gymId,
                        memberId: member.id,
                        paymentId: payment.id,
                        invoiceNumber,
                        financialYear: fy,
                        sequenceNumber: seq,
                        customerName: member.name,
                        customerPhone: member.phone,
                        customerAddress: member.address,
                        gymGstin: gym.gstin,
                        taxableAmount,
                        cgstRate,
                        cgstAmount,
                        sgstRate,
                        sgstAmount,
                        igstRate,
                        igstAmount,
                        totalAmount: dto.amount,
                        status: 'PAID',
                    },
                });
            }
            return { ...payment, invoice };
        });
        await this.audit.log({
            gymId,
            actorId: actorUserId,
            action: 'PAYMENT_RECORDED',
            entity: 'Payment',
            entityId: result.id,
            metadata: { amount: dto.amount, method: dto.method },
        });
        return result;
    }
    async createRazorpayOrder(gymId, dto) {
        const member = await this.prisma.member.findFirst({
            where: { id: dto.memberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
        });
        if (!member)
            throw new common_1.NotFoundException('Member not found');
        const settings = await this.prisma.gymSettings.findUnique({ where: { gymId } });
        const keyId = settings?.razorpayKeyId || process.env.RAZORPAY_KEY_ID;
        const keySecret = settings?.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET;
        if (!keyId || !keySecret) {
            throw new common_1.BadRequestException('Razorpay credentials are not configured for this gym. Configure them in Settings or use UPI/Cash/Card.');
        }
        const receipt = `gymos_${gymId.slice(0, 8)}_${Date.now()}`;
        const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const response = await fetch('https://api.razorpay.com/v1/orders', {
            method: 'POST',
            headers: {
                Authorization: `Basic ${auth}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount: Math.round(dto.amount * 100),
                currency: 'INR',
                receipt,
                notes: {
                    gymId,
                    memberId: dto.memberId,
                    subscriptionId: dto.subscriptionId ?? '',
                },
            }),
        });
        if (!response.ok) {
            const errText = await response.text();
            throw new common_1.BadRequestException(`Razorpay order failed: ${errText}`);
        }
        const order = await response.json();
        await this.prisma.payment.create({
            data: {
                gymId,
                memberId: dto.memberId,
                subscriptionId: dto.subscriptionId,
                amount: dto.amount,
                method: 'RAZORPAY',
                status: 'PENDING',
                razorpayOrderId: order.id,
            },
        });
        return { orderId: order.id, amount: order.amount, currency: order.currency, keyId };
    }
    async handleRazorpayWebhook(rawBody, signature) {
        if (!signature)
            throw new common_1.BadRequestException('Missing Razorpay signature');
        const payload = JSON.parse(rawBody);
        const paymentEntity = payload?.payload?.payment?.entity;
        const orderId = paymentEntity?.order_id;
        if (!orderId)
            return { ignored: true };
        const payment = await this.prisma.payment.findFirst({
            where: { razorpayOrderId: orderId },
            include: { gym: { include: { settings: true } } },
        });
        if (!payment)
            return { ignored: true };
        const secret = payment.gym.settings?.razorpayWebhookSec || process.env.RAZORPAY_WEBHOOK_SECRET;
        if (!secret)
            throw new common_1.BadRequestException('Webhook secret not configured');
        const expectedSig = crypto
            .createHmac('sha256', secret)
            .update(rawBody)
            .digest('hex');
        if (expectedSig !== signature) {
            throw new common_1.BadRequestException('Invalid Razorpay webhook signature');
        }
        if (payload.event === 'payment.captured' && payment.status !== 'COMPLETED') {
            await this.prisma.payment.update({
                where: { id: payment.id },
                data: {
                    status: 'COMPLETED',
                    razorpayPaymentId: paymentEntity.id,
                    transactionRef: paymentEntity.id,
                    paidAt: new Date(),
                },
            });
        }
        return { received: true };
    }
    async listInvoices(gymId) {
        return this.prisma.invoice.findMany({
            where: { gymId },
            include: {
                member: { select: { id: true, name: true, phone: true, memberCode: true } },
            },
            orderBy: { issuedAt: 'desc' },
            take: 100,
        });
    }
    async generateInvoicePdf(gymId, invoiceId) {
        const invoice = await this.prisma.invoice.findFirst({
            where: { id: invoiceId, gymId },
            include: { gym: true, member: true },
        });
        if (!invoice)
            throw new common_1.NotFoundException('Invoice not found');
        return new Promise((resolve, reject) => {
            const doc = new pdfkit_1.default({ size: 'A4', margin: 48 });
            const chunks = [];
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);
            doc.fontSize(20).fillColor('#0F172A').text(invoice.gym.name, { align: 'left' });
            doc.fontSize(10).fillColor('#475569');
            if (invoice.gym.address)
                doc.text(invoice.gym.address);
            if (invoice.gym.phone)
                doc.text(`Phone: ${invoice.gym.phone}`);
            if (invoice.gymGstin)
                doc.text(`GSTIN: ${invoice.gymGstin}`);
            doc.moveDown(1.5);
            doc.fontSize(14).fillColor('#0F172A').text(`TAX INVOICE: ${invoice.invoiceNumber}`);
            doc.fontSize(10).fillColor('#475569');
            doc.text(`Financial Year: ${invoice.financialYear}`);
            doc.text(`Issued Date: ${invoice.issuedAt.toISOString().slice(0, 10)}`);
            doc.text(`Status: ${invoice.status}`);
            doc.moveDown(1);
            doc.fontSize(11).fillColor('#0F172A').text('Billed To:');
            doc.fontSize(10).fillColor('#334155').text(invoice.customerName);
            if (invoice.customerPhone)
                doc.text(`Phone: ${invoice.customerPhone}`);
            if (invoice.customerAddress)
                doc.text(invoice.customerAddress);
            doc.moveDown(1.5);
            doc.fontSize(11).fillColor('#0F172A').text('Summary', { underline: true });
            doc.moveDown(0.5);
            doc.fontSize(10).fillColor('#334155');
            doc.text(`Taxable Amount: INR ${invoice.taxableAmount.toFixed(2)}`);
            if (invoice.cgstAmount > 0) {
                doc.text(`CGST (${invoice.cgstRate}%): INR ${invoice.cgstAmount.toFixed(2)}`);
                doc.text(`SGST (${invoice.sgstRate}%): INR ${invoice.sgstAmount.toFixed(2)}`);
            }
            if (invoice.igstAmount > 0) {
                doc.text(`IGST (${invoice.igstRate}%): INR ${invoice.igstAmount.toFixed(2)}`);
            }
            doc.moveDown(0.5);
            doc.fontSize(13).fillColor('#0F172A').text(`Total Paid: INR ${invoice.totalAmount.toFixed(2)}`);
            doc.moveDown(2);
            doc.fontSize(9).fillColor('#64748B').text('Generated by GymOS Multi-Tenant SaaS Platform');
            doc.end();
        });
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map