import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { EnquiriesService } from './enquiries.service';
import {
  CreateEnquiryDto,
  ListEnquiriesQueryDto,
  LogFollowUpDto,
  UpdateEnquiryDto,
} from './dto/enquiries.dto';
import { CurrentTenant, TenantContext } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Enquiries & Follow-ups')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('enquiries')
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Get()
  @RequirePermissions('enquiries:read')
  @ApiOperation({ summary: 'List enquiries ordered by lead score' })
  findAll(@CurrentTenant() tenant: TenantContext, @Query() query: ListEnquiriesQueryDto) {
    return this.enquiriesService.findAll(tenant.gymId, query);
  }

  @Get('followups/queue')
  @RequirePermissions('enquiries:read')
  @ApiOperation({ summary: 'Get prioritized daily follow-up call list' })
  getQueue(@CurrentTenant() tenant: TenantContext) {
    return this.enquiriesService.getFollowUpQueue(tenant.gymId);
  }

  @Post()
  @RequirePermissions('enquiries:write')
  @ApiOperation({ summary: 'Create new enquiry with lead scoring' })
  create(@CurrentTenant() tenant: TenantContext, @Body() dto: CreateEnquiryDto) {
    return this.enquiriesService.create(tenant.gymId, dto);
  }

  @Patch(':id')
  @RequirePermissions('enquiries:write')
  @ApiOperation({ summary: 'Update enquiry stage, score, or assignee' })
  update(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Body() dto: UpdateEnquiryDto,
  ) {
    return this.enquiriesService.update(tenant.gymId, id, dto);
  }

  @Post(':id/followups')
  @RequirePermissions('enquiries:write')
  @ApiOperation({ summary: 'Log follow-up and schedule next follow-up' })
  logFollowUp(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Body() dto: LogFollowUpDto,
  ) {
    return this.enquiriesService.logFollowUp(tenant.gymId, id, tenant.gymUserId, dto);
  }
}
