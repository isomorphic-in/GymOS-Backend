import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PrismaService } from '../../prisma/prisma.service';

export class CreateReferralDto {
  @ApiProperty()
  @IsString()
  referrerMemberId: string;

  @ApiProperty()
  @IsString()
  referredName: string;

  @ApiProperty()
  @IsString()
  referredPhone: string;
}

export class CreateTestimonialDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  memberId?: string;

  @ApiProperty()
  @IsString()
  authorName: string;

  @ApiProperty({ minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty()
  @IsString()
  quote: string;

  @ApiProperty()
  @IsBoolean()
  consentGiven: boolean;
}

@Injectable()
export class MarketingService {
  constructor(private prisma: PrismaService) {}

  listReferrals(gymId: string) {
    return this.prisma.referral.findMany({
      where: { gymId },
      include: {
        referrer: { select: { id: true, name: true, memberCode: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createReferral(gymId: string, dto: CreateReferralDto) {
    const member = await this.prisma.member.findFirst({
      where: { id: dto.referrerMemberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
    });
    if (!member) throw new NotFoundException('Referrer member not found');

    const code = `${member.memberCode}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    return this.prisma.referral.create({
      data: {
        gymId,
        referrerMemberId: member.id,
        code,
        referredName: dto.referredName,
        referredPhone: dto.referredPhone,
      },
    });
  }

  listTestimonials(gymId: string) {
    return this.prisma.testimonial.findMany({
      where: { gymId },
      orderBy: { createdAt: 'desc' },
    });
  }

  createTestimonial(gymId: string, dto: CreateTestimonialDto) {
    return this.prisma.testimonial.create({
      data: {
        gymId,
        memberId: dto.memberId,
        authorName: dto.authorName,
        rating: dto.rating,
        quote: dto.quote,
        consentGiven: dto.consentGiven,
        isPublished: false,
      },
    });
  }

  async publishTestimonial(gymId: string, id: string, publish: boolean) {
    const t = await this.prisma.testimonial.findFirst({ where: { id, gymId } });
    if (!t) throw new NotFoundException('Testimonial not found');
    if (publish && !t.consentGiven) {
      throw new BadRequestException(
        'Cannot publish testimonial without explicit member consent',
      );
    }
    return this.prisma.testimonial.update({
      where: { id },
      data: { isPublished: publish },
    });
  }

  async getCreativeTemplates(gymId: string) {
    const gym = await this.prisma.gym.findUnique({ where: { id: gymId } });
    return [
      {
        id: 'new-year-offer',
        title: 'Transformation Challenge',
        headline: `Join ${gym?.name ?? 'Our Gym'} Today`,
        subheadline: 'Free Trial Session + Personalised Workout Plan',
        cta: 'Book Your Free Trial',
      },
      {
        id: 'referral-bonus',
        title: 'Refer & Earn',
        headline: 'Train Together, Save Together',
        subheadline: 'Refer a friend and get 15 days extended on your plan',
        cta: 'Share Referral Link',
      },
    ];
  }
}
