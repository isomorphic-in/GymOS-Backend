import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { EnquirySource, EnquiryStage } from '@prisma/client';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

export class ListEnquiriesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: EnquiryStage })
  @IsOptional()
  @IsEnum(EnquiryStage)
  stage?: EnquiryStage;

  @ApiPropertyOptional({ enum: EnquirySource })
  @IsOptional()
  @IsEnum(EnquirySource)
  source?: EnquirySource;
}

export class CreateEnquiryDto {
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

  @ApiPropertyOptional({ enum: EnquirySource, default: 'WALK_IN' })
  @IsOptional()
  @IsEnum(EnquirySource)
  source?: EnquirySource = 'WALK_IN';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assignedToId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  nextFollowUpAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  score?: number;
}

export class UpdateEnquiryDto {
  @ApiPropertyOptional({ enum: EnquiryStage })
  @IsOptional()
  @IsEnum(EnquiryStage)
  stage?: EnquiryStage;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  score?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assignedToId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  nextFollowUpAt?: string;
}

export class LogFollowUpDto {
  @ApiPropertyOptional({ default: 'CALL' })
  @IsOptional()
  @IsString()
  channel?: string = 'CALL';

  @ApiProperty()
  @IsString()
  outcome: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  nextFollowUpAt?: string;

  @ApiPropertyOptional({ enum: EnquiryStage })
  @IsOptional()
  @IsEnum(EnquiryStage)
  newStage?: EnquiryStage;
}
