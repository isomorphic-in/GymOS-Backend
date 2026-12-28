import { Injectable, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { PlanType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export class CreateWorkoutTemplateDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  goal?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  level?: string;

  @ApiProperty()
  @IsArray()
  days: any[];
}

export class CreateDietTemplateDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  goal?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  totalKcal?: number;

  @ApiProperty()
  @IsArray()
  meals: any[];
}

export class AssignMemberPlanDto {
  @ApiProperty()
  @IsArray()
  memberIds: string[];

  @ApiProperty({ enum: PlanType })
  @IsEnum(PlanType)
  type: PlanType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  templateId?: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  customContent: any;
}

@Injectable()
export class FitnessService {
  constructor(private prisma: PrismaService) {}

  listWorkoutTemplates(gymId: string) {
    return this.prisma.workoutTemplate.findMany({
      where: { gymId },
      orderBy: { createdAt: 'desc' },
    });
  }

  createWorkoutTemplate(gymId: string, dto: CreateWorkoutTemplateDto) {
    return this.prisma.workoutTemplate.create({
      data: { gymId, ...dto },
    });
  }

  listDietTemplates(gymId: string) {
    return this.prisma.dietTemplate.findMany({
      where: { gymId },
      orderBy: { createdAt: 'desc' },
    });
  }

  createDietTemplate(gymId: string, dto: CreateDietTemplateDto) {
    return this.prisma.dietTemplate.create({
      data: { gymId, ...dto },
    });
  }

  async assignPlans(gymId: string, dto: AssignMemberPlanDto) {
    const created: any[] = [];
    for (const memberId of dto.memberIds) {
      const member = await this.prisma.member.findFirst({
        where: { id: memberId, gymId, AND: [{ OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }] }] },
      });
      if (!member) continue;

      const plan = await this.prisma.memberPlan.create({
        data: {
          gymId,
          memberId,
          type: dto.type,
          workoutTemplateId: dto.type === 'WORKOUT' ? dto.templateId : null,
          dietTemplateId: dto.type === 'DIET' ? dto.templateId : null,
          title: dto.title,
          customContent: dto.customContent,
        },
      });
      created.push(plan);
    }
    return created;
  }

  getMemberPlans(gymId: string, memberId: string) {
    return this.prisma.memberPlan.findMany({
      where: { gymId, memberId, isActive: true },
      orderBy: { assignedAt: 'desc' },
    });
  }

  async customizeMemberPlan(gymId: string, planId: string, customContent: any, title?: string) {
    const existing = await this.prisma.memberPlan.findFirst({
      where: { id: planId, gymId },
    });
    if (!existing) throw new NotFoundException('Member plan not found');
    return this.prisma.memberPlan.update({
      where: { id: planId },
      data: {
        customContent,
        ...(title ? { title } : {}),
      },
    });
  }
}
