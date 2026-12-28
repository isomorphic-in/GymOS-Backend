import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as XLSX from 'xlsx';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
  CommitImportDto,
  InviteStaffDto,
  UpdateGymProfileDto,
  UpdateGymSettingsDto,
} from './dto/gym.dto';

@Injectable()
export class GymService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async getGymProfile(gymId: string) {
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
    if (!gym) throw new NotFoundException('Gym not found');
    return gym;
  }

  async updateGymProfile(gymId: string, dto: UpdateGymProfileDto, actorId: string) {
    const data: any = { ...dto };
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

  async updateSettings(gymId: string, dto: UpdateGymSettingsDto, actorId: string) {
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

  async getOnboardingChecklist(gymId: string) {
    const [gym, plansCount, membersCount, staffCount] = await Promise.all([
      this.prisma.gym.findUnique({
        where: { id: gymId },
        include: { settings: true, whatsappConn: true },
      }),
      this.prisma.membershipPlan.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
      this.prisma.member.count({ where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } }),
      this.prisma.gymUser.count({ where: { gymId, isActive: true } }),
    ]);

    if (!gym) throw new NotFoundException('Gym not found');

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

  async getStaff(gymId: string) {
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

  async inviteStaff(gymId: string, dto: InviteStaffDto, actorId: string) {
    if (dto.roleCode === 'SUPER_ADMIN' || dto.roleCode === 'GYM_MEMBER') {
      throw new BadRequestException('Invalid staff role');
    }

    const role = await this.prisma.role.findUnique({ where: { code: dto.roleCode } });
    if (!role) throw new BadRequestException('Role not found');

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
      throw new ConflictException('User is already part of this gym');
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

  async toggleStaffStatus(gymId: string, gymUserId: string, isActive: boolean) {
    const gu = await this.prisma.gymUser.findFirst({
      where: { id: gymUserId, gymId },
      include: { role: true },
    });
    if (!gu) throw new NotFoundException('Staff member not found');
    if (gu.role.code === 'GYM_OWNER') {
      throw new BadRequestException('Cannot deactivate the gym owner');
    }
    return this.prisma.gymUser.update({
      where: { id: gymUserId },
      data: { isActive },
    });
  }

  getImportTemplateCsv(): string {
    return [
      'name,phone,email,plan_name,start_date,end_date,outstanding_dues,address,emergency_contact',
      'Aarav Sharma,9876543210,aarav@example.com,Monthly,2026-12-01,2026-12-31,0,Indiranagar Bengaluru,9876500001',
      'Priya Nair,9876543211,priya@example.com,Quarterly,2026-11-15,2027-02-13,500,Koramangala Bengaluru,9876500002',
    ].join('\n');
  }

  async previewImportFile(gymId: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File is required');

    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const firstSheet = workbook.SheetNames[0];
    if (!firstSheet) throw new BadRequestException('Empty spreadsheet');

    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(
      workbook.Sheets[firstSheet],
      { defval: '' },
    );

    if (rows.length === 0) {
      throw new BadRequestException('No data rows found in file');
    }

    const headers = Object.keys(rows[0]);
    const autoMapping = this.detectColumnMapping(headers);

    const existingPhones = new Set(
      (
        await this.prisma.member.findMany({
          where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
          select: { phone: true },
        })
      ).map((m) => m.phone),
    );

    const preview = rows.slice(0, 50).map((row, idx) => {
      const phone = String(row[autoMapping.phone ?? ''] ?? '').trim();
      const name = String(row[autoMapping.name ?? ''] ?? '').trim();
      const errors: string[] = [];
      if (!name) errors.push('Missing name');
      if (!phone || phone.length < 8) errors.push('Invalid phone');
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

  async commitImport(gymId: string, dto: CommitImportDto, actorId: string) {
    const existingMembers = await this.prisma.member.findMany({
      where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
      select: { phone: true },
    });
    const existingPhones = new Set(existingMembers.map((m) => m.phone));
    let memberCount = existingMembers.length;

    let imported = 0;
    let skippedDuplicates = 0;
    let failed = 0;
    const errors: { row: number; reason: string }[] = [];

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
            currentPlanEnd:
              currentPlanEnd && !isNaN(currentPlanEnd.getTime())
                ? currentPlanEnd
                : null,
            status:
              currentPlanEnd && !isNaN(currentPlanEnd.getTime()) && currentPlanEnd < new Date()
                ? 'EXPIRED'
                : 'ACTIVE',
          },
        });
        existingPhones.add(phone);
        imported++;
      } catch (e: any) {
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

  private detectColumnMapping(headers: string[]): Record<string, string | null> {
    const find = (patterns: string[]) =>
      headers.find((h) =>
        patterns.some((p) => h.toLowerCase().replace(/[^a-z0-9]/g, '').includes(p)),
      ) ?? null;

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
}
