import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
  CreateMemberDto,
  ListMembersQueryDto,
  RenewMembershipDto,
  UpdateMemberDto,
} from './dto/members.dto';

@Injectable()
export class MembersService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findAll(gymId: string, query: ListMembersQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {
      gymId,
      AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
      ...(query.status ? { status: query.status } : {}),
      ...(query.trainerId ? { trainerId: query.trainerId } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search, mode: 'insensitive' } },
              { memberCode: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.member.findMany({
        where,
        include: {
          trainer: {
            include: { user: { select: { name: true } } },
          },
          subscriptions: {
            orderBy: { endDate: 'desc' },
            take: 1,
            include: { plan: { select: { id: true, name: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.member.count({ where }),
    ]);

    return {
      items: items.map((m) => ({
        ...m,
        trainerName: m.trainer?.user.name ?? null,
        currentPlanName: m.subscriptions[0]?.plan.name ?? null,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(gymId: string, id: string) {
    const member = await this.prisma.member.findFirst({
      where: { id, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
      include: {
        trainer: { include: { user: { select: { id: true, name: true, phone: true } } } },
        subscriptions: {
          orderBy: { startDate: 'desc' },
          include: { plan: true },
        },
        payments: {
          orderBy: { paidAt: 'desc' },
          take: 20,
          include: { invoice: { select: { id: true, invoiceNumber: true } } },
        },
        attendance: {
          orderBy: { checkInAt: 'desc' },
          take: 30,
        },
        memberPlans: {
          where: { isActive: true },
          orderBy: { assignedAt: 'desc' },
        },
      },
    });
    if (!member) throw new NotFoundException('Member not found');
    return member;
  }

  async create(gymId: string, dto: CreateMemberDto, actorGymUserId: string, actorUserId: string) {
    const existing = await this.prisma.member.findUnique({
      where: { gymId_phone: { gymId, phone: dto.phone.trim() } },
    });
    if (existing && !existing.deletedAt) {
      throw new ConflictException('Member with this phone number already exists in this gym');
    }

    const totalCount = await this.prisma.member.count({ where: { gymId } });
    const memberCode = `GYM-${String(totalCount + 1).padStart(4, '0')}`;

    const plan = dto.planId
      ? await this.prisma.membershipPlan.findFirst({
          where: { id: dto.planId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
        })
      : null;
    if (dto.planId && !plan) throw new BadRequestException('Selected plan not found');

    const memberRole = await this.prisma.role.findUnique({ where: { code: 'GYM_MEMBER' } });

    const result = await this.prisma.$transaction(async (tx) => {
      let gymUserId: string | null = null;
      if (dto.createAppLogin !== false && memberRole) {
        let user = await tx.user.findFirst({
          where: {
            OR: [
              { phone: dto.phone.trim() },
              ...(dto.email ? [{ email: dto.email.trim().toLowerCase() }] : []),
            ],
          },
        });
        if (!user) {
          const passwordHash = await bcrypt.hash(dto.phone.trim().slice(-6) || '123456', 10);
          user = await tx.user.create({
            data: {
              name: dto.name.trim(),
              phone: dto.phone.trim(),
              email: dto.email?.trim().toLowerCase(),
              passwordHash,
            },
          });
        }
        const existingGu = await tx.gymUser.findUnique({
          where: { gymId_userId: { gymId, userId: user.id } },
        });
        if (existingGu) {
          gymUserId = existingGu.id;
        } else {
          const gu = await tx.gymUser.create({
            data: {
              gymId,
              userId: user.id,
              roleId: memberRole.id,
              joinedAt: new Date(),
            },
          });
          gymUserId = gu.id;
        }
      }

      const startDate = new Date();
      const endDate = plan
        ? new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000)
        : null;
      const netAmount = plan ? Math.max(0, plan.price + plan.setupFee - (dto.discount ?? 0)) : 0;
      const paid = dto.amountPaid ?? (dto.paymentMethod ? netAmount : 0);
      const dues = Math.max(0, netAmount - paid);

      const member = await tx.member.create({
        data: {
          gymId,
          gymUserId,
          trainerId: dto.trainerId,
          memberCode,
          name: dto.name.trim(),
          phone: dto.phone.trim(),
          email: dto.email?.trim().toLowerCase(),
          address: dto.address,
          emergencyContact: dto.emergencyContact,
          gender: dto.gender,
          currentPlanEnd: endDate,
          outstandingDues: dues,
          referralCode: `REF-${memberCode}`,
        },
      });

      if (plan && endDate) {
        const sub = await tx.subscription.create({
          data: {
            gymId,
            memberId: member.id,
            planId: plan.id,
            startDate,
            endDate,
            amount: plan.price + plan.setupFee,
            discount: dto.discount ?? 0,
            netAmount,
            status: 'ACTIVE',
          },
        });

        if (paid > 0 && dto.paymentMethod) {
          await tx.payment.create({
            data: {
              gymId,
              memberId: member.id,
              subscriptionId: sub.id,
              recordedById: actorGymUserId,
              amount: paid,
              method: dto.paymentMethod,
              status: 'COMPLETED',
            },
          });
        }
      }

      return member;
    });

    await this.audit.log({
      gymId,
      actorId: actorUserId,
      action: 'MEMBER_CREATED',
      entity: 'Member',
      entityId: result.id,
    });

    return this.findOne(gymId, result.id);
  }

  async update(gymId: string, id: string, dto: UpdateMemberDto, actorUserId: string) {
    const member = await this.prisma.member.findFirst({ where: { id, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] } });
    if (!member) throw new NotFoundException('Member not found');

    const updated = await this.prisma.member.update({
      where: { id },
      data: dto,
    });

    await this.audit.log({
      gymId,
      actorId: actorUserId,
      action: 'MEMBER_UPDATED',
      entity: 'Member',
      entityId: id,
    });

    return updated;
  }

  async renew(
    gymId: string,
    memberId: string,
    dto: RenewMembershipDto,
    actorGymUserId: string,
    actorUserId: string,
  ) {
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
    });
    if (!member) throw new NotFoundException('Member not found');

    const plan = await this.prisma.membershipPlan.findFirst({
      where: { id: dto.planId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
    });
    if (!plan) throw new NotFoundException('Membership plan not found');

    const now = new Date();
    const baseStart =
      member.currentPlanEnd && member.currentPlanEnd > now ? member.currentPlanEnd : now;
    const endDate = new Date(
      baseStart.getTime() + plan.durationDays * 24 * 60 * 60 * 1000,
    );
    const netAmount = Math.max(0, plan.price - (dto.discount ?? 0));
    const paid = dto.amountPaid ?? netAmount;
    const extraDues = Math.max(0, netAmount - paid);

    const result = await this.prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.create({
        data: {
          gymId,
          memberId,
          planId: plan.id,
          startDate: baseStart,
          endDate,
          amount: plan.price,
          discount: dto.discount ?? 0,
          netAmount,
          status: 'ACTIVE',
        },
      });

      if (paid > 0) {
        await tx.payment.create({
          data: {
            gymId,
            memberId,
            subscriptionId: sub.id,
            recordedById: actorGymUserId,
            amount: paid,
            method: dto.paymentMethod,
            transactionRef: dto.transactionRef,
            status: 'COMPLETED',
          },
        });
      }

      const updatedMember = await tx.member.update({
        where: { id: memberId },
        data: {
          status: 'ACTIVE',
          currentPlanEnd: endDate,
          outstandingDues: { increment: extraDues },
        },
      });

      return { subscription: sub, member: updatedMember };
    });

    await this.audit.log({
      gymId,
      actorId: actorUserId,
      action: 'MEMBERSHIP_RENEWED',
      entity: 'Member',
      entityId: memberId,
      metadata: { planId: plan.id, paid },
    });

    return result;
  }

  async getAtRiskMembers(gymId: string, days = 7) {
    const threshold = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    return this.prisma.member.findMany({
      where: {
        gymId,
        AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
        status: 'ACTIVE',
        OR: [
          { lastCheckInAt: { lt: threshold } },
          { lastCheckInAt: null, joinDate: { lt: threshold } },
        ],
      },
      orderBy: { lastCheckInAt: 'asc' },
      take: 100,
    });
  }

  async getRenewalsDue(gymId: string, withinDays = 7) {
    const now = new Date();
    const upper = new Date(now.getTime() + withinDays * 24 * 60 * 60 * 1000);
    return this.prisma.member.findMany({
      where: {
        gymId,
        AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }],
        currentPlanEnd: {
          gte: now,
          lte: upper,
        },
      },
      include: {
        subscriptions: {
          orderBy: { endDate: 'desc' },
          take: 1,
          include: { plan: true },
        },
      },
      orderBy: { currentPlanEnd: 'asc' },
    });
  }
}
