import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GymService } from './gym.service';
import {
  CommitImportDto,
  InviteStaffDto,
  UpdateGymProfileDto,
  UpdateGymSettingsDto,
} from './dto/gym.dto';
import {
  AuthUser,
  CurrentTenant,
  CurrentUser,
  TenantContext,
} from '../../common/decorators/current-user.decorator';
import { Public, RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Gym & Onboarding')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('gym')
export class GymController {
  constructor(private readonly gymService: GymService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current gym profile and settings' })
  getProfile(@CurrentTenant() tenant: TenantContext) {
    return this.gymService.getGymProfile(tenant.gymId);
  }

  @Patch('profile')
  @RequirePermissions('gym:write')
  @ApiOperation({ summary: 'Update gym profile (Onboarding Step 2 & 7)' })
  updateProfile(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateGymProfileDto,
  ) {
    return this.gymService.updateGymProfile(tenant.gymId, dto, user.userId);
  }

  @Patch('settings')
  @RequirePermissions('settings:write')
  @ApiOperation({ summary: 'Update gym GST, Razorpay, and operational settings' })
  updateSettings(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateGymSettingsDto,
  ) {
    return this.gymService.updateSettings(tenant.gymId, dto, user.userId);
  }

  @Get('onboarding/checklist')
  @ApiOperation({ summary: 'Get onboarding completion checklist & reception QR token' })
  getChecklist(@CurrentTenant() tenant: TenantContext) {
    return this.gymService.getOnboardingChecklist(tenant.gymId);
  }

  @Get('staff')
  @RequirePermissions('staff:read')
  @ApiOperation({ summary: 'List gym staff' })
  getStaff(@CurrentTenant() tenant: TenantContext) {
    return this.gymService.getStaff(tenant.gymId);
  }

  @Post('staff/invite')
  @RequirePermissions('staff:write')
  @ApiOperation({ summary: 'Invite staff member (Onboarding Step 5)' })
  inviteStaff(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Body() dto: InviteStaffDto,
  ) {
    return this.gymService.inviteStaff(tenant.gymId, dto, user.userId);
  }

  @Patch('staff/:gymUserId/status')
  @RequirePermissions('staff:write')
  @ApiOperation({ summary: 'Activate or deactivate staff member' })
  toggleStaffStatus(
    @CurrentTenant() tenant: TenantContext,
    @Param('gymUserId') gymUserId: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.gymService.toggleStaffStatus(tenant.gymId, gymUserId, body.isActive);
  }

  @Public()
  @Get('import/template')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="gymos-member-import-template.csv"')
  @ApiOperation({ summary: 'Download sample CSV template for member import' })
  downloadTemplate() {
    return this.gymService.getImportTemplateCsv();
  }

  @Post('import/preview')
  @RequirePermissions('members:write')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload CSV/Excel for automatic column detection and preview' })
  previewImport(
    @CurrentTenant() tenant: TenantContext,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.gymService.previewImportFile(tenant.gymId, file);
  }

  @Post('import/commit')
  @RequirePermissions('members:write')
  @ApiOperation({ summary: 'Commit mapped member import rows' })
  commitImport(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Body() dto: CommitImportDto,
  ) {
    return this.gymService.commitImport(tenant.gymId, dto, user.userId);
  }
}
