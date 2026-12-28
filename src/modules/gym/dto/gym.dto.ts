import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { RoleCode } from '@prisma/client';

export class UpdateGymProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pincode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  stateCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  openingHours?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  weeklyHolidays?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  onboardingStep?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  onboardingDone?: boolean;
}

export class UpdateGymSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  gstEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  gstRate?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  invoicePrefix?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  razorpayKeyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  razorpayKeySecret?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  razorpayWebhookSec?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  otpLoginEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ownerSummaryTime?: string;
}

export class InviteStaffDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  phone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ enum: RoleCode })
  @IsEnum(RoleCode)
  roleCode: RoleCode;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tempPassword?: string;
}

export class CommitImportDto {
  @ApiProperty({ description: 'Column mapping: { name: "Full Name", phone: "Mobile", ... }' })
  @IsObject()
  mapping: Record<string, string>;

  @ApiProperty({ description: 'Parsed rows to import' })
  @IsArray()
  rows: Record<string, any>[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  skipDuplicates?: boolean = true;
}
