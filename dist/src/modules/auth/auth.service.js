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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const bcrypt = __importStar(require("bcryptjs"));
const crypto = __importStar(require("crypto"));
const uuid_1 = require("uuid");
const prisma_service_1 = require("../../prisma/prisma.service");
const redis_service_1 = require("../../redis/redis.service");
const audit_service_1 = require("../audit/audit.service");
let AuthService = AuthService_1 = class AuthService {
    prisma;
    jwtService;
    config;
    redis;
    audit;
    logger = new common_1.Logger(AuthService_1.name);
    constructor(prisma, jwtService, config, redis, audit) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.config = config;
        this.redis = redis;
        this.audit = audit;
    }
    hashToken(token) {
        return crypto.createHash('sha256').update(token).digest('hex');
    }
    slugify(text) {
        return (text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') +
            '-' +
            crypto.randomBytes(2).toString('hex'));
    }
    async registerOwner(dto) {
        const existing = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: dto.email.toLowerCase() }, { phone: dto.phone }],
            },
        });
        if (existing) {
            throw new common_1.ConflictException('A user with this email or phone already exists');
        }
        const ownerRole = await this.prisma.role.findUnique({
            where: { code: 'GYM_OWNER' },
        });
        if (!ownerRole) {
            throw new common_1.BadRequestException('System roles not seeded. Run database seed first.');
        }
        const starterPlan = await this.prisma.saasPlan.findFirst({
            where: { isActive: true },
            orderBy: { monthlyPrice: 'asc' },
        });
        const passwordHash = await bcrypt.hash(dto.password, 12);
        const result = await this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    name: dto.ownerName,
                    email: dto.email.toLowerCase(),
                    phone: dto.phone,
                    passwordHash,
                },
            });
            const gym = await tx.gym.create({
                data: {
                    name: dto.gymName,
                    slug: this.slugify(dto.gymName),
                    phone: dto.phone,
                    email: dto.email.toLowerCase(),
                    status: 'ONBOARDING',
                    onboardingStep: 2,
                    saasPlanId: starterPlan?.id,
                    saasExpiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                    settings: {
                        create: {
                            currency: 'INR',
                            timezone: 'Asia/Kolkata',
                            invoicePrefix: dto.gymName
                                .replace(/[^A-Za-z]/g, '')
                                .substring(0, 3)
                                .toUpperCase() || 'GYM',
                        },
                    },
                    whatsappConn: {
                        create: {
                            isConnected: false,
                        },
                    },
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
                    {
                        gymId: gym.id,
                        name: 'Monthly',
                        description: 'Standard 1-month gym access',
                        durationDays: 30,
                        price: 1500,
                        isDefault: true,
                    },
                    {
                        gymId: gym.id,
                        name: 'Quarterly',
                        description: '3-month transformation plan',
                        durationDays: 90,
                        price: 4000,
                        isDefault: true,
                    },
                    {
                        gymId: gym.id,
                        name: 'Half-Yearly',
                        description: '6-month fitness commitment',
                        durationDays: 180,
                        price: 7500,
                        isDefault: true,
                    },
                    {
                        gymId: gym.id,
                        name: 'Annual',
                        description: '12-month best value membership',
                        durationDays: 365,
                        price: 12000,
                        isDefault: true,
                    },
                ],
            });
            return { user, gym };
        });
        await this.audit.log({
            gymId: result.gym.id,
            actorId: result.user.id,
            actorEmail: result.user.email ?? undefined,
            action: 'GYM_REGISTERED',
            entity: 'Gym',
            entityId: result.gym.id,
        });
        return this.buildAuthResponse(result.user.id);
    }
    async login(dto) {
        const identifier = dto.identifier.trim().toLowerCase();
        const user = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: identifier }, { phone: dto.identifier.trim() }],
                AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
            },
        });
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const valid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!valid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        return this.buildAuthResponse(user.id, dto.deviceInfo);
    }
    async requestOtp(dto) {
        const user = await this.prisma.user.findFirst({
            where: { phone: dto.phone.trim(), AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], isActive: true },
        });
        if (!user) {
            return { sent: true, message: 'If the phone is registered, an OTP has been sent.' };
        }
        const otp = this.config.get('NODE_ENV') === 'development'
            ? '123456'
            : Math.floor(100000 + Math.random() * 900000).toString();
        await this.redis.set(`otp:login:${dto.phone.trim()}`, this.hashToken(otp), 600);
        this.logger.log(`OTP generated for ${dto.phone} (dev mode uses 123456)`);
        return { sent: true, message: 'OTP sent successfully' };
    }
    async verifyOtp(dto) {
        const storedHash = await this.redis.get(`otp:login:${dto.phone.trim()}`);
        if (!storedHash || storedHash !== this.hashToken(dto.otp.trim())) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP');
        }
        const user = await this.prisma.user.findFirst({
            where: { phone: dto.phone.trim(), AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }], isActive: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        await this.redis.del(`otp:login:${dto.phone.trim()}`);
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        return this.buildAuthResponse(user.id, dto.deviceInfo);
    }
    async forgotPassword(dto) {
        const identifier = dto.identifier.trim().toLowerCase();
        const user = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: identifier }, { phone: dto.identifier.trim() }],
                AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
            },
        });
        if (user) {
            const otp = this.config.get('NODE_ENV') === 'development'
                ? '123456'
                : Math.floor(100000 + Math.random() * 900000).toString();
            await this.redis.set(`otp:reset:${user.id}`, this.hashToken(otp), 600);
            this.logger.log(`Password reset OTP generated for user ${user.id}`);
        }
        return {
            sent: true,
            message: 'If an account matches, a reset code has been sent.',
        };
    }
    async resetPassword(dto) {
        const identifier = dto.identifier.trim().toLowerCase();
        const user = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: identifier }, { phone: dto.identifier.trim() }],
                AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
            },
        });
        if (!user) {
            throw new common_1.BadRequestException('Invalid reset request');
        }
        const storedHash = await this.redis.get(`otp:reset:${user.id}`);
        if (!storedHash || storedHash !== this.hashToken(dto.otp.trim())) {
            throw new common_1.BadRequestException('Invalid or expired reset code');
        }
        const passwordHash = await bcrypt.hash(dto.newPassword, 12);
        await this.prisma.$transaction([
            this.prisma.user.update({
                where: { id: user.id },
                data: { passwordHash },
            }),
            this.prisma.refreshToken.updateMany({
                where: { userId: user.id, revokedAt: null },
                data: { revokedAt: new Date() },
            }),
        ]);
        await this.redis.del(`otp:reset:${user.id}`);
        return { reset: true };
    }
    async refreshTokens(dto) {
        const tokenHash = this.hashToken(dto.refreshToken);
        const existing = await this.prisma.refreshToken.findUnique({
            where: { tokenHash },
            include: { user: true },
        });
        if (!existing) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        if (existing.revokedAt) {
            await this.prisma.refreshToken.updateMany({
                where: { familyId: existing.familyId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
            throw new common_1.UnauthorizedException('Refresh token reuse detected. Session revoked.');
        }
        if (existing.expiresAt < new Date() || !existing.user.isActive) {
            throw new common_1.UnauthorizedException('Refresh token expired');
        }
        await this.prisma.refreshToken.update({
            where: { id: existing.id },
            data: { revokedAt: new Date() },
        });
        return this.buildAuthResponse(existing.userId, dto.deviceInfo, existing.familyId);
    }
    async logout(userId, refreshToken) {
        if (refreshToken) {
            await this.prisma.refreshToken.updateMany({
                where: { userId, tokenHash: this.hashToken(refreshToken) },
                data: { revokedAt: new Date() },
            });
        }
        else {
            await this.prisma.refreshToken.updateMany({
                where: { userId, revokedAt: null },
                data: { revokedAt: new Date() },
            });
        }
        return { loggedOut: true };
    }
    async getMe(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                avatarUrl: true,
                isSuperAdmin: true,
                gymUsers: {
                    where: {
                        isActive: true,
                        gym: { OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] },
                    },
                    include: {
                        gym: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                logoUrl: true,
                                status: true,
                                onboardingStep: true,
                                onboardingDone: true,
                                qrDisplayToken: true,
                            },
                        },
                        role: {
                            include: {
                                permissions: { include: { permission: true } },
                            },
                        },
                        memberProfile: {
                            select: { id: true, memberCode: true, status: true },
                        },
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('User not found');
        }
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            avatarUrl: user.avatarUrl,
            isSuperAdmin: user.isSuperAdmin,
            gyms: user.gymUsers.map((gu) => ({
                gymId: gu.gym.id,
                gymName: gu.gym.name,
                slug: gu.gym.slug,
                logoUrl: gu.gym.logoUrl,
                gymStatus: gu.gym.status,
                onboardingStep: gu.gym.onboardingStep,
                onboardingDone: gu.gym.onboardingDone,
                qrDisplayToken: gu.gym.qrDisplayToken,
                gymUserId: gu.id,
                roleCode: gu.role.code,
                roleName: gu.role.name,
                permissions: gu.role.permissions.map((p) => p.permission.code),
                memberId: gu.memberProfile?.id ?? null,
            })),
        };
    }
    async registerDeviceToken(userId, token, platform = 'android') {
        return this.prisma.deviceToken.upsert({
            where: { token },
            update: { userId, platform },
            create: { userId, token, platform },
        });
    }
    async submitGymEnquiry(dto) {
        const enquiry = await this.prisma.platformEnquiry.create({
            data: {
                gymName: dto.gymName.trim(),
                ownerName: dto.ownerName.trim(),
                phone: dto.phone.trim(),
                email: dto.email.trim().toLowerCase(),
                city: dto.city?.trim(),
                notes: dto.notes?.trim(),
                status: 'NEW',
            },
        });
        return {
            submitted: true,
            enquiryId: enquiry.id,
            message: 'Onboarding request received. Our team will contact you with your login credentials and app download QR.',
        };
    }
    async buildAuthResponse(userId, deviceInfo, existingFamilyId) {
        const profile = await this.getMe(userId);
        const payload = {
            sub: profile.id,
            email: profile.email,
            phone: profile.phone,
            isSuperAdmin: profile.isSuperAdmin,
        };
        const accessToken = this.jwtService.sign(payload);
        const rawRefreshToken = crypto.randomBytes(48).toString('hex');
        const familyId = existingFamilyId ?? (0, uuid_1.v4)();
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await this.prisma.refreshToken.create({
            data: {
                userId,
                tokenHash: this.hashToken(rawRefreshToken),
                familyId,
                deviceInfo,
                expiresAt,
            },
        });
        return {
            accessToken,
            refreshToken: rawRefreshToken,
            user: profile,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService,
        redis_service_1.RedisService,
        audit_service_1.AuditService])
], AuthService);
//# sourceMappingURL=auth.service.js.map