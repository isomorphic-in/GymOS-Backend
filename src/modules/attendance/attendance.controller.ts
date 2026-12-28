import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { AttendanceService } from './attendance.service';
import {
  AuthUser,
  CurrentTenant,
  CurrentUser,
  TenantContext,
} from '../../common/decorators/current-user.decorator';
import { Public, RequirePermissions } from '../../common/decorators/auth.decorators';

class QrCheckInDto {
  @IsString()
  qrToken: string;
}

class ManualCheckInDto {
  @IsString()
  memberId: string;
}

@ApiTags('Attendance & Rotating QR')
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Public()
  @Get('reception/:displayToken')
  @ApiOperation({ summary: 'Public reception screen endpoint for 30s rotating QR' })
  receptionQr(@Param('displayToken') displayToken: string) {
    return this.attendanceService.generateReceptionQrByDisplayToken(displayToken);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Get('qr')
  @RequirePermissions('attendance:read')
  @ApiOperation({ summary: 'Get 30-second rotating QR for authenticated staff' })
  getQr(@CurrentTenant() tenant: TenantContext) {
    return this.attendanceService.generateRotatingQr(tenant.gymId);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Post('qr-checkin')
  @RequirePermissions('attendance:write')
  @ApiOperation({ summary: 'Member scans rotating QR to check in' })
  qrCheckIn(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Body() dto: QrCheckInDto,
  ) {
    return this.attendanceService.checkInByQr(tenant.gymId, user.userId, dto.qrToken);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Post('manual-checkin')
  @RequirePermissions('attendance:write')
  @ApiOperation({ summary: 'Front desk manual check-in for a member' })
  manualCheckIn(@CurrentTenant() tenant: TenantContext, @Body() dto: ManualCheckInDto) {
    return this.attendanceService.manualCheckIn(tenant.gymId, dto.memberId);
  }

  @ApiBearerAuth()
  @ApiHeader({ name: 'x-gym-id', required: true })
  @Get()
  @RequirePermissions('attendance:read')
  @ApiOperation({ summary: 'List check-ins for a date (defaults to today IST)' })
  list(@CurrentTenant() tenant: TenantContext, @Query('date') date?: string) {
    return this.attendanceService.listAttendance(tenant.gymId, date);
  }
}
