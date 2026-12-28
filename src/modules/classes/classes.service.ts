import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PrismaService } from '../../prisma/prisma.service';

export class CreateClassDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trainerId?: string;

  @ApiProperty({ minimum: 0, maximum: 6 })
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({ example: '07:00' })
  @IsString()
  startTime: string;

  @ApiProperty({ example: '08:00' })
  @IsString()
  endTime: string;

  @ApiProperty({ default: 20 })
  @IsInt()
  @Min(1)
  capacity: number = 20;
}

export class BookClassDto {
  @ApiProperty()
  @IsString()
  memberId: string;

  @ApiProperty({ example: '2026-12-29' })
  @IsString()
  sessionDate: string;
}

@Injectable()
export class ClassesService {
  constructor(private prisma: PrismaService) {}

  listClasses(gymId: string) {
    return this.prisma.gymClass.findMany({
      where: { gymId, isActive: true },
      include: {
        trainer: { include: { user: { select: { id: true, name: true } } } },
        _count: { select: { bookings: true } },
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  createClass(gymId: string, dto: CreateClassDto) {
    return this.prisma.gymClass.create({
      data: { gymId, ...dto },
    });
  }

  async bookClass(gymId: string, classId: string, dto: BookClassDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const gymClass = await tx.gymClass.findFirst({
          where: { id: classId, gymId, isActive: true },
        });
        if (!gymClass) throw new NotFoundException('Class not found');

        const existing = await tx.classBooking.findUnique({
          where: {
            classId_memberId_sessionDate: {
              classId,
              memberId: dto.memberId,
              sessionDate: dto.sessionDate,
            },
          },
        });
        if (existing && existing.status !== 'CANCELLED') {
          throw new ConflictException('Member already booked for this class session');
        }

        const confirmedCount = await tx.classBooking.count({
          where: {
            classId,
            sessionDate: dto.sessionDate,
            status: 'CONFIRMED',
          },
        });

        const isWaitlisted = confirmedCount >= gymClass.capacity;
        const waitlistCount = isWaitlisted
          ? await tx.classBooking.count({
              where: {
                classId,
                sessionDate: dto.sessionDate,
                status: 'WAITLISTED',
              },
            })
          : 0;

        if (existing) {
          return tx.classBooking.update({
            where: { id: existing.id },
            data: {
              status: isWaitlisted ? 'WAITLISTED' : 'CONFIRMED',
              position: isWaitlisted ? waitlistCount + 1 : 1,
            },
          });
        }

        return tx.classBooking.create({
          data: {
            gymId,
            classId,
            memberId: dto.memberId,
            sessionDate: dto.sessionDate,
            status: isWaitlisted ? 'WAITLISTED' : 'CONFIRMED',
            position: isWaitlisted ? waitlistCount + 1 : 1,
          },
        });
      },
    );
  }

  /**
   * Cancels a booking and promotes the next waitlisted member if a confirmed spot opens.
   */
  async cancelBooking(gymId: string, bookingId: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.classBooking.findFirst({
        where: { id: bookingId, gymId },
      });
      if (!booking) throw new NotFoundException('Booking not found');

      const wasConfirmed = booking.status === 'CONFIRMED';

      const cancelled = await tx.classBooking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
      });

      let promoted: any = null;
      if (wasConfirmed) {
        const nextWaitlisted = await tx.classBooking.findFirst({
          where: {
            gymId,
            classId: booking.classId,
            sessionDate: booking.sessionDate,
            status: 'WAITLISTED',
          },
          orderBy: { position: 'asc' },
        });
        if (nextWaitlisted) {
          promoted = await tx.classBooking.update({
            where: { id: nextWaitlisted.id },
            data: { status: 'CONFIRMED', position: 1 },
          });
        }
      }

      return { cancelled, promoted };
    });
  }

  async markAttendance(gymId: string, bookingId: string) {
    const booking = await this.prisma.classBooking.findFirst({
      where: { id: bookingId, gymId },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return this.prisma.classBooking.update({
      where: { id: bookingId },
      data: { status: 'ATTENDED' },
    });
  }

  listSessionBookings(gymId: string, classId: string, sessionDate: string) {
    return this.prisma.classBooking.findMany({
      where: { gymId, classId, sessionDate },
      include: {
        member: { select: { id: true, name: true, phone: true, memberCode: true } },
      },
      orderBy: [{ status: 'asc' }, { position: 'asc' }],
    });
  }
}
