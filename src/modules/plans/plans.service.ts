import { Injectable, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PrismaService } from '../../prisma/prisma.service';

export class CreatePlanDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  durationDays: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  setupFee?: number = 0;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

export class UpdatePlanDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  durationDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  setupFee?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@Injectable()
export class PlansService {
  constructor(private prisma: PrismaService) {}

  findAll(gymId: string) {
    return this.prisma.membershipPlan.findMany({
      where: { gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
      orderBy: { durationDays: 'asc' },
    });
  }

  create(gymId: string, dto: CreatePlanDto) {
    return this.prisma.membershipPlan.create({
      data: { gymId, ...dto },
    });
  }

  async update(gymId: string, id: string, dto: UpdatePlanDto) {
    const plan = await this.prisma.membershipPlan.findFirst({
      where: { id, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
    });
    if (!plan) throw new NotFoundException('Membership plan not found');
    return this.prisma.membershipPlan.update({ where: { id }, data: dto });
  }

  async remove(gymId: string, id: string) {
    const plan = await this.prisma.membershipPlan.findFirst({
      where: { id, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
    });
    if (!plan) throw new NotFoundException('Membership plan not found');
    return this.prisma.membershipPlan.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}
