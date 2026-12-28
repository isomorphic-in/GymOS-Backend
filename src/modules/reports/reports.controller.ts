import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import {
  AuthUser,
  CurrentTenant,
  CurrentUser,
  TenantContext,
} from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Dashboard & Reports')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard/today')
  @ApiOperation({ summary: 'Get Today Dashboard metrics and operational lists' })
  today(@CurrentTenant() tenant: TenantContext, @CurrentUser() user: AuthUser) {
    return this.reportsService.getTodayDashboard(tenant.gymId, user.userId);
  }

  @Get('analytics')
  @RequirePermissions('reports:read')
  @ApiOperation({ summary: 'Get gym analytics & KPIs' })
  analytics(@CurrentTenant() tenant: TenantContext, @Query('days') days?: string) {
    return this.reportsService.getAnalytics(tenant.gymId, Number(days) || 30);
  }

  @Get('export/payments')
  @RequirePermissions('reports:read')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="gymos-payments-report.csv"')
  @ApiOperation({ summary: 'Export payments report as CSV' })
  exportPayments(@CurrentTenant() tenant: TenantContext) {
    return this.reportsService.exportPaymentsCsv(tenant.gymId);
  }
}
