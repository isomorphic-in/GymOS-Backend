import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateSaasPlanDto,
  SuperAdminCreateGymDto,
  SuperAdminService,
  SuperAdminUpdateGymDto,
} from './super-admin.service';
import { SuperAdminOnly } from '../../common/decorators/auth.decorators';
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Super Admin')
@ApiBearerAuth()
@SuperAdminOnly()
@Controller('super-admin')
export class SuperAdminController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get platform-wide SaaS metrics and analytics' })
  stats() {
    return this.superAdminService.getPlatformStats();
  }

  @Get('gyms')
  @ApiOperation({ summary: 'List all gyms on the platform' })
  listGyms() {
    return this.superAdminService.listGyms();
  }

  @Post('gyms')
  @ApiOperation({ summary: 'Create a new gym and owner account' })
  createGym(@CurrentUser() user: AuthUser, @Body() dto: SuperAdminCreateGymDto) {
    return this.superAdminService.createGymWithOwner(dto, user.userId);
  }

  @Patch('gyms/:id')
  @ApiOperation({ summary: 'Edit gym, suspend/activate, or change SaaS plan' })
  updateGym(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: SuperAdminUpdateGymDto,
  ) {
    return this.superAdminService.updateGym(id, dto, user.userId);
  }

  @Post('gyms/:id/reset-owner-password')
  @ApiOperation({ summary: 'Securely reset gym owner password' })
  resetPassword(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: { newPassword: string },
  ) {
    return this.superAdminService.resetOwnerPassword(id, body.newPassword, user.userId);
  }

  @Get('plans')
  @ApiOperation({ summary: 'List SaaS subscription plans' })
  listPlans() {
    return this.superAdminService.listSaasPlans();
  }

  @Post('plans')
  @ApiOperation({ summary: 'Create SaaS subscription plan' })
  createPlan(@Body() dto: CreateSaasPlanDto) {
    return this.superAdminService.createSaasPlan(dto);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List platform audit logs' })
  auditLogs() {
    return this.superAdminService.listAuditLogs();
  }

  @Get('enquiries')
  @ApiOperation({ summary: 'List gym onboarding enquiries submitted from app' })
  listEnquiries() {
    return this.superAdminService.listPlatformEnquiries();
  }

  @Post('enquiries/:id/approve')
  @ApiOperation({ summary: 'Approve enquiry, create gym + owner credentials + app QR' })
  approveEnquiry(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() body: SuperAdminCreateGymDto & { appDownloadUrl?: string },
  ) {
    return this.superAdminService.approveEnquiry(id, body, user.userId, body.appDownloadUrl);
  }

  @Patch('enquiries/:id')
  @ApiOperation({ summary: 'Update enquiry status (CONTACTED, REJECTED)' })
  updateEnquiry(@Param('id') id: string, @Body() body: { status: string }) {
    return this.superAdminService.updateEnquiryStatus(id, body.status);
  }

  @Post('app-qr')
  @ApiOperation({ summary: 'Generate QR code for gym owners to download the app' })
  appQr(@Body() body: { url?: string }) {
    return this.superAdminService.getAppDownloadQr(body?.url);
  }
}
