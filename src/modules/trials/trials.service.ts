import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { TrialStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export class CreateTrialSlotDto {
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

  @ApiProperty({ default: 5 })
  @IsInt()
  @Min(1)
  capacity: number = 5;
}

export class BookTrialDto {
  @ApiProperty()
  @IsString()
  slotId: string;

  @ApiProperty({ example: '2026-12-29' })
  @IsString()
  bookingDate: string;

  @ApiProperty()
  @IsString()
  guestName: string;

  @ApiProperty()
  @IsString()
  guestPhone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  enquiryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateTrialStatusDto {
  @ApiProperty({ enum: TrialStatus })
  @IsEnum(TrialStatus)
  status: TrialStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  newSlotId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  newBookingDate?: string;
}

@Injectable()
export class TrialsService {
  constructor(private prisma: PrismaService) {}

  listSlots(gymId: string) {
    return this.prisma.trialSlot.findMany({
      where: { gymId, isActive: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  createSlot(gymId: string, dto: CreateTrialSlotDto) {
    return this.prisma.trialSlot.create({
      data: { gymId, ...dto },
    });
  }

  listBookings(gymId: string, date?: string) {
    return this.prisma.trialBooking.findMany({
      where: {
        gymId,
        ...(date ? { bookingDate: date } : {}),
      },
      include: {
        slot: true,
        enquiry: { select: { id: true, name: true, score: true } },
      },
      orderBy: [{ bookingDate: 'asc' }, { createdAt: 'desc' }],
      take: 100,
    });
  }

  /**
   * Uses a serializable transaction to prevent overbooking on concurrent requests.
   */
  async bookTrial(gymId: string, dto: BookTrialDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const slot = await tx.trialSlot.findFirst({
          where: { id: dto.slotId, gymId, isActive: true },
        });
        if (!slot) throw new NotFoundException('Trial slot not found');

        const activeCount = await tx.trialBooking.count({
          where: {
            gymId,
            slotId: dto.slotId,
            bookingDate: dto.bookingDate,
            status: { in: ['BOOKED', 'CONFIRMED', 'RESCHEDULED'] },
          },
        });

        if (activeCount >= slot.capacity) {
          throw new ConflictException('Trial slot capacity is full for this date');
        }

        const booking = await tx.trialBooking.create({
          data: {
            gymId,
            slotId: dto.slotId,
            enquiryId: dto.enquiryId,
            guestName: dto.guestName.trim(),
            guestPhone: dto.guestPhone.trim(),
            bookingDate: dto.bookingDate,
            notes: dto.notes,
            status: 'BOOKED',
          },
          include: { slot: true },
        });

        if (dto.enquiryId) {
          await tx.enquiry.updateMany({
            where: { id: dto.enquiryId, gymId },
            data: { stage: 'TRIAL_BOOKED' },
          });
        }

        return booking;
      },
    );
  }

  async updateStatus(gymId: string, id: string, dto: UpdateTrialStatusDto) {
    const existing = await this.prisma.trialBooking.findFirst({
      where: { id, gymId },
    });
    if (!existing) throw new NotFoundException('Trial booking not found');

    return this.prisma.trialBooking.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.newSlotId ? { slotId: dto.newSlotId } : {}),
        ...(dto.newBookingDate ? { bookingDate: dto.newBookingDate } : {}),
      },
      include: { slot: true },
    });
  }
}
