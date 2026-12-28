import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  BookTrialDto,
  CreateTrialSlotDto,
  TrialsService,
  UpdateTrialStatusDto,
} from './trials.service';
import { CurrentTenant, TenantContext } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Trial Bookings')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('trials')
export class TrialsController {
  constructor(private readonly trialsService: TrialsService) {}

  @Get('slots')
  @RequirePermissions('trials:read')
  @ApiOperation({ summary: 'List trial slots' })
  listSlots(@CurrentTenant() tenant: TenantContext) {
    return this.trialsService.listSlots(tenant.gymId);
  }

  @Post('slots')
  @RequirePermissions('trials:write')
  @ApiOperation({ summary: 'Create trial slot' })
  createSlot(@CurrentTenant() tenant: TenantContext, @Body() dto: CreateTrialSlotDto) {
    return this.trialsService.createSlot(tenant.gymId, dto);
  }

  @Get('bookings')
  @RequirePermissions('trials:read')
  @ApiOperation({ summary: 'List trial bookings' })
  listBookings(@CurrentTenant() tenant: TenantContext, @Query('date') date?: string) {
    return this.trialsService.listBookings(tenant.gymId, date);
  }

  @Post('bookings')
  @RequirePermissions('trials:write')
  @ApiOperation({ summary: 'Book trial slot (transactional capacity check)' })
  book(@CurrentTenant() tenant: TenantContext, @Body() dto: BookTrialDto) {
    return this.trialsService.bookTrial(tenant.gymId, dto);
  }

  @Patch('bookings/:id')
  @RequirePermissions('trials:write')
  @ApiOperation({ summary: 'Confirm, cancel, reschedule, or mark show-up' })
  update(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Body() dto: UpdateTrialStatusDto,
  ) {
    return this.trialsService.updateStatus(tenant.gymId, id, dto);
  }
}
