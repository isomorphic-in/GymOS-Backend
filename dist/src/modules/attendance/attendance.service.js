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
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto = __importStar(require("crypto"));
const QRCode = __importStar(require("qrcode"));
const prisma_service_1 = require("../../prisma/prisma.service");
const redis_service_1 = require("../../redis/redis.service");
let AttendanceService = class AttendanceService {
    prisma;
    redis;
    config;
    constructor(prisma, redis, config) {
        this.prisma = prisma;
        this.redis = redis;
        this.config = config;
    }
    getTodayIst() {
        return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    }
    signQrPayload(gymId, windowTs, nonce) {
        const secret = this.config.get('QR_HMAC_SECRET', 'gymos_qr_secret');
        return crypto
            .createHmac('sha256', secret)
            .update(`${gymId}:${windowTs}:${nonce}`)
            .digest('hex')
            .slice(0, 24);
    }
    async generateRotatingQr(gymId) {
        const nowSec = Math.floor(Date.now() / 1000);
        const windowTs = Math.floor(nowSec / 30) * 30;
        const expiresAt = (windowTs + 30) * 1000;
        const nonce = crypto.randomBytes(8).toString('hex');
        const sig = this.signQrPayload(gymId, windowTs, nonce);
        const tokenPayload = JSON.stringify({ g: gymId, w: windowTs, n: nonce, s: sig });
        const qrToken = Buffer.from(tokenPayload).toString('base64url');
        const qrDataUrl = await QRCode.toDataURL(qrToken, { width: 320, margin: 2 });
        return {
            qrToken,
            qrDataUrl,
            expiresAt,
            refreshIntervalSeconds: 30,
        };
    }
    async generateReceptionQrByDisplayToken(displayToken) {
        const gym = await this.prisma.gym.findUnique({
            where: { qrDisplayToken: displayToken },
            select: { id: true, name: true, status: true },
        });
        if (!gym || gym.status === 'SUSPENDED') {
            throw new common_1.NotFoundException('Invalid reception QR display URL');
        }
        const qr = await this.generateRotatingQr(gym.id);
        return { gymName: gym.name, ...qr };
    }
    async checkInByQr(gymId, userId, qrToken) {
        let parsed;
        try {
            const raw = Buffer.from(qrToken, 'base64url').toString('utf8');
            parsed = JSON.parse(raw);
        }
        catch {
            throw new common_1.BadRequestException('Invalid QR code format');
        }
        if (parsed.g !== gymId) {
            throw new common_1.ForbiddenException('QR code belongs to a different gym');
        }
        const expectedSig = this.signQrPayload(parsed.g, parsed.w, parsed.n);
        if (expectedSig !== parsed.s) {
            throw new common_1.ForbiddenException('Invalid QR signature');
        }
        const nowSec = Math.floor(Date.now() / 1000);
        if (nowSec - parsed.w > 40 || parsed.w > nowSec + 5) {
            throw new common_1.BadRequestException('QR code expired. Please scan the refreshed QR.');
        }
        const gymUser = await this.prisma.gymUser.findUnique({
            where: { gymId_userId: { gymId, userId } },
            include: { memberProfile: true },
        });
        const member = gymUser?.memberProfile;
        if (!member) {
            throw new common_1.ForbiddenException('Member profile not found for this gym');
        }
        if (member.status !== 'ACTIVE') {
            throw new common_1.ForbiddenException(`Membership is ${member.status}. Please renew at front desk.`);
        }
        if (member.currentPlanEnd && member.currentPlanEnd < new Date()) {
            throw new common_1.ForbiddenException('Membership has expired. Please renew to check in.');
        }
        const nonceKey = `qr_nonce:${gymId}:${parsed.n}:${member.id}`;
        const claimed = await this.redis.setNx(nonceKey, '1', 120);
        if (!claimed) {
            throw new common_1.BadRequestException('This QR check-in has already been used');
        }
        const todayIst = this.getTodayIst();
        const existingToday = await this.prisma.attendance.findFirst({
            where: { gymId, memberId: member.id, checkInDate: todayIst },
        });
        if (existingToday) {
            throw new common_1.BadRequestException('You have already checked in today');
        }
        const attendance = await this.prisma.$transaction(async (tx) => {
            const record = await tx.attendance.create({
                data: {
                    gymId,
                    memberId: member.id,
                    checkInDate: todayIst,
                    method: 'QR',
                    qrNonce: `${parsed.n}:${member.id}`,
                },
            });
            await tx.member.update({
                where: { id: member.id },
                data: { lastCheckInAt: new Date() },
            });
            return record;
        });
        return {
            checkedIn: true,
            memberName: member.name,
            memberCode: member.memberCode,
            checkInAt: attendance.checkInAt,
            attendanceId: attendance.id,
        };
    }
    async manualCheckIn(gymId, memberId) {
        const member = await this.prisma.member.findFirst({
            where: { id: memberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
        });
        if (!member)
            throw new common_1.NotFoundException('Member not found');
        if (member.status !== 'ACTIVE') {
            throw new common_1.BadRequestException(`Cannot check in member with status ${member.status}`);
        }
        const todayIst = this.getTodayIst();
        const existingToday = await this.prisma.attendance.findFirst({
            where: { gymId, memberId, checkInDate: todayIst },
        });
        if (existingToday) {
            throw new common_1.BadRequestException('Member already checked in today');
        }
        const attendance = await this.prisma.$transaction(async (tx) => {
            const rec = await tx.attendance.create({
                data: {
                    gymId,
                    memberId,
                    checkInDate: todayIst,
                    method: 'MANUAL',
                },
            });
            await tx.member.update({
                where: { id: memberId },
                data: { lastCheckInAt: new Date() },
            });
            return rec;
        });
        return attendance;
    }
    async listAttendance(gymId, date) {
        const checkInDate = date || this.getTodayIst();
        return this.prisma.attendance.findMany({
            where: { gymId, checkInDate },
            include: {
                member: {
                    select: { id: true, name: true, phone: true, memberCode: true, status: true },
                },
            },
            orderBy: { checkInAt: 'desc' },
        });
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService,
        config_1.ConfigService])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map