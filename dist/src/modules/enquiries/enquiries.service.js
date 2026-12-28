"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnquiriesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let EnquiriesService = class EnquiriesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    computeInitialScore(source) {
        const map = {
            WALK_IN: 80,
            REFERRAL: 85,
            WHATSAPP: 70,
            WEBSITE_FORM: 65,
            QR_POSTER: 60,
            MANUAL: 55,
        };
        return map[source] ?? 50;
    }
    async findAll(gymId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const skip = (page - 1) * limit;
        const where = {
            gymId,
            AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
            ...(query.stage ? { stage: query.stage } : {}),
            ...(query.source ? { source: query.source } : {}),
            ...(query.search
                ? {
                    OR: [
                        { name: { contains: query.search, mode: 'insensitive' } },
                        { phone: { contains: query.search, mode: 'insensitive' } },
                    ],
                }
                : {}),
        };
        const [items, total] = await Promise.all([
            this.prisma.enquiry.findMany({
                where,
                include: {
                    assignedTo: { include: { user: { select: { name: true } } } },
                    followups: { orderBy: { completedAt: 'desc' }, take: 3 },
                },
                orderBy: [{ score: 'desc' }, { createdAt: 'desc' }],
                skip,
                take: limit,
            }),
            this.prisma.enquiry.count({ where }),
        ]);
        return {
            items,
            meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async create(gymId, dto) {
        const source = dto.source ?? 'WALK_IN';
        const score = dto.score ?? this.computeInitialScore(source);
        return this.prisma.enquiry.create({
            data: {
                gymId,
                name: dto.name.trim(),
                phone: dto.phone.trim(),
                email: dto.email?.trim().toLowerCase(),
                source,
                score,
                assignedToId: dto.assignedToId,
                notes: dto.notes,
                nextFollowUpAt: dto.nextFollowUpAt
                    ? new Date(dto.nextFollowUpAt)
                    : new Date(Date.now() + 2 * 60 * 60 * 1000),
            },
        });
    }
    async update(gymId, id, dto) {
        const enquiry = await this.prisma.enquiry.findFirst({
            where: { id, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
        });
        if (!enquiry)
            throw new common_1.NotFoundException('Enquiry not found');
        return this.prisma.enquiry.update({
            where: { id },
            data: {
                ...dto,
                nextFollowUpAt: dto.nextFollowUpAt ? new Date(dto.nextFollowUpAt) : undefined,
            },
        });
    }
    async getFollowUpQueue(gymId) {
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        return this.prisma.enquiry.findMany({
            where: {
                gymId,
                AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
                stage: { notIn: ['CONVERTED', 'LOST'] },
                OR: [
                    { nextFollowUpAt: { lte: endOfToday } },
                    { nextFollowUpAt: null },
                ],
            },
            include: {
                assignedTo: { include: { user: { select: { name: true } } } },
                followups: { orderBy: { completedAt: 'desc' }, take: 1 },
            },
            orderBy: [{ score: 'desc' }, { nextFollowUpAt: 'asc' }],
            take: 50,
        });
    }
    async logFollowUp(gymId, enquiryId, staffId, dto) {
        const enquiry = await this.prisma.enquiry.findFirst({
            where: { id: enquiryId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
        });
        if (!enquiry)
            throw new common_1.NotFoundException('Enquiry not found');
        return this.prisma.$transaction(async (tx) => {
            const followup = await tx.followUp.create({
                data: {
                    gymId,
                    enquiryId,
                    staffId,
                    channel: dto.channel ?? 'CALL',
                    outcome: dto.outcome,
                    notes: dto.notes,
                    nextFollowUpAt: dto.nextFollowUpAt ? new Date(dto.nextFollowUpAt) : null,
                },
            });
            const updatedEnquiry = await tx.enquiry.update({
                where: { id: enquiryId },
                data: {
                    lastContactAt: new Date(),
                    nextFollowUpAt: dto.nextFollowUpAt ? new Date(dto.nextFollowUpAt) : null,
                    stage: dto.newStage ?? (enquiry.stage === 'NEW' ? 'CONTACTED' : enquiry.stage),
                },
            });
            return { followup, enquiry: updatedEnquiry };
        });
    }
};
exports.EnquiriesService = EnquiriesService;
exports.EnquiriesService = EnquiriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], EnquiriesService);
//# sourceMappingURL=enquiries.service.js.map