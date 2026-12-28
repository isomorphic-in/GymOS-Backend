import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateReferralDto,
  CreateTestimonialDto,
  MarketingService,
} from './marketing.service';
import { CurrentTenant, TenantContext } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Marketing & Referrals')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('marketing')
export class MarketingController {
  constructor(private readonly marketingService: MarketingService) {}

  @Get('referrals')
  @RequirePermissions('marketing:read')
  @ApiOperation({ summary: 'List referrals' })
  listReferrals(@CurrentTenant() tenant: TenantContext) {
    return this.marketingService.listReferrals(tenant.gymId);
  }

  @Post('referrals')
  @RequirePermissions('marketing:read')
  @ApiOperation({ summary: 'Create referral entry' })
  createReferral(@CurrentTenant() tenant: TenantContext, @Body() dto: CreateReferralDto) {
    return this.marketingService.createReferral(tenant.gymId, dto);
  }

  @Get('testimonials')
  @RequirePermissions('marketing:read')
  @ApiOperation({ summary: 'List testimonials' })
  listTestimonials(@CurrentTenant() tenant: TenantContext) {
    return this.marketingService.listTestimonials(tenant.gymId);
  }

  @Post('testimonials')
  @RequirePermissions('marketing:write')
  @ApiOperation({ summary: 'Create testimonial with consent flag' })
  createTestimonial(@CurrentTenant() tenant: TenantContext, @Body() dto: CreateTestimonialDto) {
    return this.marketingService.createTestimonial(tenant.gymId, dto);
  }

  @Patch('testimonials/:id/publish')
  @RequirePermissions('marketing:write')
  @ApiOperation({ summary: 'Publish or unpublish testimonial (requires consent)' })
  publish(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Body() body: { publish: boolean },
  ) {
    return this.marketingService.publishTestimonial(tenant.gymId, id, body.publish);
  }

  @Get('creatives')
  @RequirePermissions('marketing:read')
  @ApiOperation({ summary: 'Get social media creative templates' })
  creatives(@CurrentTenant() tenant: TenantContext) {
    return this.marketingService.getCreativeTemplates(tenant.gymId);
  }
}
