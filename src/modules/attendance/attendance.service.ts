import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as QRCode from 'qrcode';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class AttendanceService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private config: ConfigService,
  ) {}

  private getTodayIst(): string {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  }

  private signQrPayload(gymId: string, windowTs: number, nonce: string): string {
    const secret = this.config.get<string>('QR_HMAC_SECRET', 'gymos_qr_secret');
    return crypto
      .createHmac('sha256', secret)
      .update(`${gymId}:${windowTs}:${nonce}`)
      .digest('hex')
      .slice(0, 24);
  }

  async generateRotatingQr(gymId: string) {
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

  async generateReceptionQrByDisplayToken(displayToken: string) {
    const gym = await this.prisma.gym.findUnique({
      where: { qrDisplayToken: displayToken },
      select: { id: true, name: true, status: true },
    });
    if (!gym || gym.status === 'SUSPENDED') {
      throw new NotFoundException('Invalid reception QR display URL');
    }
    const qr = await this.generateRotatingQr(gym.id);
    return { gymName: gym.name, ...qr };
  }

  async checkInByQr(gymId: string, userId: string, qrToken: string) {
    let parsed: { g: string; w: number; n: string; s: string };
    try {
      const raw = Buffer.from(qrToken, 'base64url').toString('utf8');
      parsed = JSON.parse(raw);
    } catch {
      throw new BadRequestException('Invalid QR code format');
    }

    if (parsed.g !== gymId) {
      throw new ForbiddenException('QR code belongs to a different gym');
    }

    const expectedSig = this.signQrPayload(parsed.g, parsed.w, parsed.n);
    if (expectedSig !== parsed.s) {
      throw new ForbiddenException('Invalid QR signature');
    }

    // Allow current 30s window or 10s grace from previous window
    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec - parsed.w > 40 || parsed.w > nowSec + 5) {
      throw new BadRequestException('QR code expired. Please scan the refreshed QR.');
    }

    // Find member profile for authenticated user in this gym
    const gymUser = await this.prisma.gymUser.findUnique({
      where: { gymId_userId: { gymId, userId } },
      include: { memberProfile: true },
    });
    const member = gymUser?.memberProfile;
    if (!member) {
      throw new ForbiddenException('Member profile not found for this gym');
    }
    if (member.status !== 'ACTIVE') {
      throw new ForbiddenException(`Membership is ${member.status}. Please renew at front desk.`);
    }
    if (member.currentPlanEnd && member.currentPlanEnd < new Date()) {
      throw new ForbiddenException('Membership has expired. Please renew to check in.');
    }

    // Enforce one-time nonce per member-window in Redis
    const nonceKey = `qr_nonce:${gymId}:${parsed.n}:${member.id}`;
    const claimed = await this.redis.setNx(nonceKey, '1', 120);
    if (!claimed) {
      throw new BadRequestException('This QR check-in has already been used');
    }

    const todayIst = this.getTodayIst();
    const existingToday = await this.prisma.attendance.findFirst({
      where: { gymId, memberId: member.id, checkInDate: todayIst },
    });
    if (existingToday) {
      throw new BadRequestException('You have already checked in today');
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

  async manualCheckIn(gymId: string, memberId: string) {
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
    });
    if (!member) throw new NotFoundException('Member not found');
    if (member.status !== 'ACTIVE') {
      throw new BadRequestException(`Cannot check in member with status ${member.status}`);
    }

    const todayIst = this.getTodayIst();
    const existingToday = await this.prisma.attendance.findFirst({
      where: { gymId, memberId, checkInDate: todayIst },
    });
    if (existingToday) {
      throw new BadRequestException('Member already checked in today');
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

  async listAttendance(gymId: string, date?: string) {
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
}
