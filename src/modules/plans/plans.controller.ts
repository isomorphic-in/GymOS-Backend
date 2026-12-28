import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreatePlanDto, PlansService, UpdatePlanDto } from './plans.service';
import { CurrentTenant, TenantContext } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Membership Plans')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get()
  @ApiOperation({ summary: 'List membership plans for gym' })
  findAll(@CurrentTenant() tenant: TenantContext) {
    return this.plansService.findAll(tenant.gymId);
  }

  @Post()
  @RequirePermissions('plans:write')
  @ApiOperation({ summary: 'Create membership plan' })
  create(@CurrentTenant() tenant: TenantContext, @Body() dto: CreatePlanDto) {
    return this.plansService.create(tenant.gymId, dto);
  }

  @Patch(':id')
  @RequirePermissions('plans:write')
  @ApiOperation({ summary: 'Update membership plan' })
  update(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Body() dto: UpdatePlanDto,
  ) {
    return this.plansService.update(tenant.gymId, id, dto);
  }

  @Delete(':id')
  @RequirePermissions('plans:write')
  @ApiOperation({ summary: 'Soft delete membership plan' })
  remove(@CurrentTenant() tenant: TenantContext, @Param('id') id: string) {
    return this.plansService.remove(tenant.gymId, id);
  }
}
