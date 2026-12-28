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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminService = exports.CreateSaasPlanDto = exports.SuperAdminUpdateGymDto = exports.SuperAdminCreateGymDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const crypto = __importStar(require("crypto"));
const QRCode = __importStar(require("qrcode"));
const prisma_service_1 = require("../../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
class SuperAdminCreateGymDto {
    gymName;
    ownerName;
    ownerEmail;
    ownerPhone;
    ownerPassword;
    city;
    saasPlanId;
}
exports.SuperAdminCreateGymDto = SuperAdminCreateGymDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminCreateGymDto.prototype, "gymName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminCreateGymDto.prototype, "ownerName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], SuperAdminCreateGymDto.prototype, "ownerEmail", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminCreateGymDto.prototype, "ownerPhone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], SuperAdminCreateGymDto.prototype, "ownerPassword", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminCreateGymDto.prototype, "city", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminCreateGymDto.prototype, "saasPlanId", void 0);
class SuperAdminUpdateGymDto {
    name;
    status;
    saasPlanId;
    city;
}
exports.SuperAdminUpdateGymDto = SuperAdminUpdateGymDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminUpdateGymDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.GymStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.GymStatus),
    __metadata("design:type", String)
], SuperAdminUpdateGymDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminUpdateGymDto.prototype, "saasPlanId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SuperAdminUpdateGymDto.prototype, "city", void 0);
class CreateSaasPlanDto {
    code;
    name;
    monthlyPrice;
    annualPrice;
    maxMembers = 500;
    maxStaff = 20;
}
exports.CreateSaasPlanDto = CreateSaasPlanDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSaasPlanDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSaasPlanDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateSaasPlanDto.prototype, "monthlyPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateSaasPlanDto.prototype, "annualPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ default: 500 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateSaasPlanDto.prototype, "maxMembers", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ default: 20 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateSaasPlanDto.prototype, "maxStaff", void 0);
let SuperAdminService = class SuperAdminService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async getPlatformStats() {
        const [totalGyms, activeGyms, suspendedGyms, totalMembers, totalUsers, totalPaymentsAgg, recentAuditLogs,] = await Promise.all([
            this.prisma.gym.count({ where: { AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
            this.prisma.gym.count({ where: { AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], status: 'ACTIVE' } }),
            this.prisma.gym.count({ where: { AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], status: 'SUSPENDED' } }),
            this.prisma.member.count({ where: { AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
            this.prisma.user.count({ where: { AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
            this.prisma.payment.aggregate({
                where: { status: 'COMPLETED' },
                _sum: { amount: true },
            }),
            this.prisma.auditLog.findMany({
                orderBy: { createdAt: 'desc' },
                take: 25,
            }),
        ]);
        const gymsWithPlans = await this.prisma.gym.findMany({
            where: { AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], status: 'ACTIVE' },
            include: { saasPlan: true },
        });
        const estimatedMrr = gymsWithPlans.reduce((sum, g) => sum + (g.saasPlan?.monthlyPrice ?? 0), 0);
        return {
            totalGyms,
            activeGyms,
            suspendedGyms,
            totalMembers,
            totalUsers,
            estimatedMrr,
            totalProcessedVolume: totalPaymentsAgg._sum.amount ?? 0,
            recentAuditLogs,
        };
    }
    listGyms() {
        return this.prisma.gym.findMany({
            where: { AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
            include: {
                saasPlan: true,
                _count: { select: { members: true, gymUsers: true, payments: true } },
                gymUsers: {
                    where: { role: { code: 'GYM_OWNER' } },
                    include: { user: { select: { id: true, name: true, email: true, phone: true } } },
                    take: 1,
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createGymWithOwner(dto, actorId) {
        const existing = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: dto.ownerEmail.toLowerCase() }, { phone: dto.ownerPhone }],
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Owner email or phone already exists');
        }
        const ownerRole = await this.prisma.role.findUnique({ where: { code: 'GYM_OWNER' } });
        if (!ownerRole)
            throw new common_1.NotFoundException('GYM_OWNER role missing');
        const slug = dto.gymName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') +
            '-' +
            crypto.randomBytes(2).toString('hex');
        const passwordHash = await bcrypt.hash(dto.ownerPassword, 12);
        const created = await this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    name: dto.ownerName,
                    email: dto.ownerEmail.toLowerCase(),
                    phone: dto.ownerPhone,
                    passwordHash,
                },
            });
            const gym = await tx.gym.create({
                data: {
                    name: dto.gymName,
                    slug,
                    city: dto.city,
                    phone: dto.ownerPhone,
                    email: dto.ownerEmail.toLowerCase(),
                    status: 'ACTIVE',
                    onboardingStep: 7,
                    onboardingDone: true,
                    saasPlanId: dto.saasPlanId || undefined,
                    saasExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    settings: { create: {} },
                    whatsappConn: { create: {} },
                },
            });
            await tx.gymUser.create({
                data: {
                    gymId: gym.id,
                    userId: user.id,
                    roleId: ownerRole.id,
                    joinedAt: new Date(),
                },
            });
            await tx.membershipPlan.createMany({
                data: [
                    { gymId: gym.id, name: 'Monthly', durationDays: 30, price: 1500, isDefault: true },
                    { gymId: gym.id, name: 'Quarterly', durationDays: 90, price: 4000, isDefault: true },
                    { gymId: gym.id, name: 'Half-Yearly', durationDays: 180, price: 7500, isDefault: true },
                    { gymId: gym.id, name: 'Annual', durationDays: 365, price: 12000, isDefault: true },
                ],
            });
            return gym;
        });
        await this.audit.log({
            gymId: created.id,
            actorId,
            action: 'SUPER_ADMIN_CREATED_GYM',
            entity: 'Gym',
            entityId: created.id,
        });
        return created;
    }
    async updateGym(gymId, dto, actorId) {
        const gym = await this.prisma.gym.findUnique({ where: { id: gymId } });
        if (!gym)
            throw new common_1.NotFoundException('Gym not found');
        const updated = await this.prisma.gym.update({
            where: { id: gymId },
            data: dto,
        });
        await this.audit.log({
            gymId,
            actorId,
            action: 'SUPER_ADMIN_UPDATED_GYM',
            entity: 'Gym',
            entityId: gymId,
            metadata: dto,
        });
        return updated;
    }
    async resetOwnerPassword(gymId, newPassword, actorId) {
        const ownerLink = await this.prisma.gymUser.findFirst({
            where: { gymId, role: { code: 'GYM_OWNER' } },
            include: { user: true },
        });
        if (!ownerLink)
            throw new common_1.NotFoundException('Gym owner not found');
        const passwordHash = await bcrypt.hash(newPassword, 12);
        await this.prisma.$transaction([
            this.prisma.user.update({
                where: { id: ownerLink.userId },
                data: { passwordHash },
            }),
            this.prisma.refreshToken.updateMany({
                where: { userId: ownerLink.userId, revokedAt: null },
                data: { revokedAt: new Date() },
            }),
        ]);
        await this.audit.log({
            gymId,
            actorId,
            action: 'SUPER_ADMIN_RESET_OWNER_PASSWORD',
            entity: 'User',
            entityId: ownerLink.userId,
        });
        return { reset: true, ownerEmail: ownerLink.user.email };
    }
    listSaasPlans() {
        return this.prisma.saasPlan.findMany({ orderBy: { monthlyPrice: 'asc' } });
    }
    createSaasPlan(dto) {
        return this.prisma.saasPlan.create({ data: dto });
    }
    listAuditLogs() {
        return this.prisma.auditLog.findMany({
            include: { gym: { select: { name: true } } },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }
    listPlatformEnquiries() {
        return this.prisma.platformEnquiry.findMany({
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }
    async approveEnquiry(enquiryId, dto, actorId, appDownloadUrl) {
        const enquiry = await this.prisma.platformEnquiry.findUnique({
            where: { id: enquiryId },
        });
        if (!enquiry)
            throw new common_1.NotFoundException('Enquiry not found');
        const gym = await this.createGymWithOwner(dto, actorId);
        await this.prisma.platformEnquiry.update({
            where: { id: enquiryId },
            data: { status: 'APPROVED', createdGymId: gym.id },
        });
        const downloadTarget = appDownloadUrl || 'https://gymos-backend-4ibi.onrender.com/api/docs';
        const appQrDataUrl = await QRCode.toDataURL(downloadTarget, {
            width: 260,
            margin: 2,
        });
        return {
            gym,
            credentials: {
                email: dto.ownerEmail,
                phone: dto.ownerPhone,
                password: dto.ownerPassword,
            },
            appDownloadUrl: downloadTarget,
            appQrDataUrl,
        };
    }
    async updateEnquiryStatus(enquiryId, status) {
        return this.prisma.platformEnquiry.update({
            where: { id: enquiryId },
            data: { status },
        });
    }
    async getAppDownloadQr(url) {
        const target = url || 'https://gymos-backend-4ibi.onrender.com/api/docs';
        const qrDataUrl = await QRCode.toDataURL(target, { width: 260, margin: 2 });
        return { url: target, qrDataUrl };
    }
};
exports.SuperAdminService = SuperAdminService;
exports.SuperAdminService = SuperAdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], SuperAdminService);
//# sourceMappingURL=super-admin.service.js.map