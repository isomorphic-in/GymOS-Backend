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
exports.GymService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcryptjs"));
const XLSX = __importStar(require("xlsx"));
const prisma_service_1 = require("../../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
let GymService = class GymService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async getGymProfile(gymId) {
        const gym = await this.prisma.gym.findUnique({
            where: { id: gymId },
            include: {
                settings: true,
                saasPlan: true,
                whatsappConn: {
                    select: {
                        isConnected: true,
                        phoneNumberId: true,
                        autoWelcome: true,
                        autoTrialRemind: true,
                        autoReceipt: true,
                        autoRenewal: true,
                        autoWinBack: true,
                        autoOwnerSummary: true,
                    },
                },
            },
        });
        if (!gym)
            throw new common_1.NotFoundException('Gym not found');
        return gym;
    }
    async updateGymProfile(gymId, dto, actorId) {
        const data = { ...dto };
        if (dto.onboardingDone) {
            data.status = 'ACTIVE';
            data.onboardingStep = 7;
        }
        const updated = await this.prisma.gym.update({
            where: { id: gymId },
            data,
            include: { settings: true },
        });
        await this.audit.log({
            gymId,
            actorId,
            action: 'GYM_PROFILE_UPDATED',
            entity: 'Gym',
            entityId: gymId,
        });
        return updated;
    }
    async updateSettings(gymId, dto, actorId) {
        const updated = await this.prisma.gymSettings.upsert({
            where: { gymId },
            update: dto,
            create: { gymId, ...dto },
        });
        await this.audit.log({
            gymId,
            actorId,
            action: 'GYM_SETTINGS_UPDATED',
            entity: 'GymSettings',
            entityId: updated.id,
        });
        return updated;
    }
    async getOnboardingChecklist(gymId) {
        const [gym, plansCount, membersCount, staffCount] = await Promise.all([
            this.prisma.gym.findUnique({
                where: { id: gymId },
                include: { settings: true, whatsappConn: true },
            }),
            this.prisma.membershipPlan.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
            this.prisma.member.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
            this.prisma.gymUser.count({ where: { gymId, isActive: true } }),
        ]);
        if (!gym)
            throw new common_1.NotFoundException('Gym not found');
        const checklist = [
            { key: 'account', label: 'Owner account created', completed: true },
            { key: 'profile', label: 'Gym profile & timings configured', completed: Boolean(gym.address && gym.phone) },
            { key: 'plans', label: 'Membership plans ready', completed: plansCount > 0 },
            { key: 'members', label: 'Existing members imported or added', completed: membersCount > 0, optional: true },
            { key: 'staff', label: 'Staff members invited', completed: staffCount > 1, optional: true },
            { key: 'qr', label: 'Reception QR check-in URL ready', completed: Boolean(gym.qrDisplayToken) },
            { key: 'razorpay', label: 'Razorpay payments configured', completed: Boolean(gym.settings?.razorpayKeyId), optional: true },
            { key: 'whatsapp', label: 'WhatsApp Cloud API connected', completed: Boolean(gym.whatsappConn?.isConnected), optional: true },
        ];
        return {
            onboardingStep: gym.onboardingStep,
            onboardingDone: gym.onboardingDone,
            qrDisplayToken: gym.qrDisplayToken,
            checklist,
        };
    }
    async getStaff(gymId) {
        const staff = await this.prisma.gymUser.findMany({
            where: {
                gymId,
                role: { code: { not: 'GYM_MEMBER' } },
            },
            include: {
                user: { select: { id: true, name: true, email: true, phone: true, isActive: true, lastLoginAt: true } },
                role: { select: { code: true, name: true } },
            },
            orderBy: { createdAt: 'asc' },
        });
        return staff.map((s) => ({
            gymUserId: s.id,
            userId: s.user.id,
            name: s.user.name,
            email: s.user.email,
            phone: s.user.phone,
            roleCode: s.role.code,
            roleName: s.role.name,
            isActive: s.isActive,
            lastLoginAt: s.user.lastLoginAt,
        }));
    }
    async inviteStaff(gymId, dto, actorId) {
        if (dto.roleCode === 'SUPER_ADMIN' || dto.roleCode === 'GYM_MEMBER') {
            throw new common_1.BadRequestException('Invalid staff role');
        }
        const role = await this.prisma.role.findUnique({ where: { code: dto.roleCode } });
        if (!role)
            throw new common_1.BadRequestException('Role not found');
        const rawPassword = dto.tempPassword || 'GymOS@123';
        const passwordHash = await bcrypt.hash(rawPassword, 12);
        let user = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { phone: dto.phone.trim() },
                    ...(dto.email ? [{ email: dto.email.trim().toLowerCase() }] : []),
                ],
            },
        });
        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    name: dto.name.trim(),
                    phone: dto.phone.trim(),
                    email: dto.email?.trim().toLowerCase(),
                    passwordHash,
                },
            });
        }
        const existingMembership = await this.prisma.gymUser.findUnique({
            where: { gymId_userId: { gymId, userId: user.id } },
        });
        if (existingMembership) {
            throw new common_1.ConflictException('User is already part of this gym');
        }
        const gymUser = await this.prisma.gymUser.create({
            data: {
                gymId,
                userId: user.id,
                roleId: role.id,
                joinedAt: new Date(),
            },
            include: {
                user: { select: { id: true, name: true, email: true, phone: true } },
                role: { select: { code: true, name: true } },
            },
        });
        await this.audit.log({
            gymId,
            actorId,
            action: 'STAFF_INVITED',
            entity: 'GymUser',
            entityId: gymUser.id,
            metadata: { roleCode: dto.roleCode, phone: dto.phone },
        });
        return {
            gymUserId: gymUser.id,
            userId: gymUser.user.id,
            name: gymUser.user.name,
            phone: gymUser.user.phone,
            email: gymUser.user.email,
            roleCode: gymUser.role.code,
            roleName: gymUser.role.name,
            tempPassword: dto.tempPassword ? undefined : rawPassword,
        };
    }
    async toggleStaffStatus(gymId, gymUserId, isActive) {
        const gu = await this.prisma.gymUser.findFirst({
            where: { id: gymUserId, gymId },
            include: { role: true },
        });
        if (!gu)
            throw new common_1.NotFoundException('Staff member not found');
        if (gu.role.code === 'GYM_OWNER') {
            throw new common_1.BadRequestException('Cannot deactivate the gym owner');
        }
        return this.prisma.gymUser.update({
            where: { id: gymUserId },
            data: { isActive },
        });
    }
    getImportTemplateCsv() {
        return [
            'name,phone,email,plan_name,start_date,end_date,outstanding_dues,address,emergency_contact',
            'Aarav Sharma,9876543210,aarav@example.com,Monthly,2026-12-01,2026-12-31,0,Indiranagar Bengaluru,9876500001',
            'Priya Nair,9876543211,priya@example.com,Quarterly,2026-11-15,2027-02-13,500,Koramangala Bengaluru,9876500002',
        ].join('\n');
    }
    async previewImportFile(gymId, file) {
        if (!file)
            throw new common_1.BadRequestException('File is required');
        const workbook = XLSX.read(file.buffer, { type: 'buffer' });
        const firstSheet = workbook.SheetNames[0];
        if (!firstSheet)
            throw new common_1.BadRequestException('Empty spreadsheet');
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: '' });
        if (rows.length === 0) {
            throw new common_1.BadRequestException('No data rows found in file');
        }
        const headers = Object.keys(rows[0]);
        const autoMapping = this.detectColumnMapping(headers);
        const existingPhones = new Set((await this.prisma.member.findMany({
            where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
            select: { phone: true },
        })).map((m) => m.phone));
        const preview = rows.slice(0, 50).map((row, idx) => {
            const phone = String(row[autoMapping.phone ?? ''] ?? '').trim();
            const name = String(row[autoMapping.name ?? ''] ?? '').trim();
            const errors = [];
            if (!name)
                errors.push('Missing name');
            if (!phone || phone.length < 8)
                errors.push('Invalid phone');
            const isDuplicate = phone ? existingPhones.has(phone) : false;
            return {
                rowNumber: idx + 1,
                raw: row,
                valid: errors.length === 0,
                isDuplicate,
                errors,
            };
        });
        return {
            totalRows: rows.length,
            headers,
            autoMapping,
            preview,
            rows,
        };
    }
    async commitImport(gymId, dto, actorId) {
        const existingMembers = await this.prisma.member.findMany({
            where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
            select: { phone: true },
        });
        const existingPhones = new Set(existingMembers.map((m) => m.phone));
        let memberCount = existingMembers.length;
        let imported = 0;
        let skippedDuplicates = 0;
        let failed = 0;
        const errors = [];
        for (let i = 0; i < dto.rows.length; i++) {
            const row = dto.rows[i];
            const name = String(row[dto.mapping.name] ?? '').trim();
            const phone = String(row[dto.mapping.phone] ?? '').trim();
            if (!name || !phone || phone.length < 8) {
                failed++;
                errors.push({ row: i + 1, reason: 'Missing valid name or phone' });
                continue;
            }
            if (existingPhones.has(phone)) {
                if (dto.skipDuplicates !== false) {
                    skippedDuplicates++;
                    continue;
                }
            }
            try {
                memberCount++;
                const memberCode = `GYM-${String(memberCount).padStart(4, '0')}`;
                const endRaw = dto.mapping.endDate ? row[dto.mapping.endDate] : null;
                const currentPlanEnd = endRaw ? new Date(endRaw) : null;
                const duesRaw = dto.mapping.outstandingDues
                    ? Number(row[dto.mapping.outstandingDues])
                    : 0;
                await this.prisma.member.create({
                    data: {
                        gymId,
                        memberCode,
                        name,
                        phone,
                        email: dto.mapping.email ? String(row[dto.mapping.email] ?? '').trim() || null : null,
                        address: dto.mapping.address ? String(row[dto.mapping.address] ?? '').trim() || null : null,
                        emergencyContact: dto.mapping.emergencyContact
                            ? String(row[dto.mapping.emergencyContact] ?? '').trim() || null
                            : null,
                        outstandingDues: Number.isFinite(duesRaw) ? duesRaw : 0,
                        currentPlanEnd: currentPlanEnd && !isNaN(currentPlanEnd.getTime())
                            ? currentPlanEnd
                            : null,
                        status: currentPlanEnd && !isNaN(currentPlanEnd.getTime()) && currentPlanEnd < new Date()
                            ? 'EXPIRED'
                            : 'ACTIVE',
                    },
                });
                existingPhones.add(phone);
                imported++;
            }
            catch (e) {
                failed++;
                errors.push({ row: i + 1, reason: e.message ?? 'Insert failed' });
            }
        }
        await this.audit.log({
            gymId,
            actorId,
            action: 'MEMBERS_IMPORTED',
            entity: 'Member',
            metadata: { imported, skippedDuplicates, failed },
        });
        return { imported, skippedDuplicates, failed, errors };
    }
    detectColumnMapping(headers) {
        const find = (patterns) => headers.find((h) => patterns.some((p) => h.toLowerCase().replace(/[^a-z0-9]/g, '').includes(p))) ?? null;
        return {
            name: find(['name', 'fullname', 'membername']),
            phone: find(['phone', 'mobile', 'contact', 'whatsapp']),
            email: find(['email', 'mail']),
            planName: find(['plan', 'membership']),
            startDate: find(['startdate', 'joined', 'from']),
            endDate: find(['enddate', 'expiry', 'validtill', 'to']),
            outstandingDues: find(['dues', 'balance', 'pending', 'outstanding']),
            address: find(['address', 'city', 'location']),
            emergencyContact: find(['emergency']),
        };
    }
};
exports.GymService = GymService;
exports.GymService = GymService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], GymService);
//# sourceMappingURL=gym.service.js.map