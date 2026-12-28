import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AssignMemberPlanDto,
  CreateDietTemplateDto,
  CreateWorkoutTemplateDto,
  FitnessService,
} from './fitness.service';
import { CurrentTenant, TenantContext } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Workout & Diet Plans')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('fitness')
export class FitnessController {
  constructor(private readonly fitnessService: FitnessService) {}

  @Get('workouts')
  @RequirePermissions('fitness:read')
  @ApiOperation({ summary: 'List workout templates' })
  listWorkouts(@CurrentTenant() tenant: TenantContext) {
    return this.fitnessService.listWorkoutTemplates(tenant.gymId);
  }

  @Post('workouts')
  @RequirePermissions('fitness:write')
  @ApiOperation({ summary: 'Create workout template' })
  createWorkout(@CurrentTenant() tenant: TenantContext, @Body() dto: CreateWorkoutTemplateDto) {
    return this.fitnessService.createWorkoutTemplate(tenant.gymId, dto);
  }

  @Get('diets')
  @RequirePermissions('fitness:read')
  @ApiOperation({ summary: 'List diet templates' })
  listDiets(@CurrentTenant() tenant: TenantContext) {
    return this.fitnessService.listDietTemplates(tenant.gymId);
  }

  @Post('diets')
  @RequirePermissions('fitness:write')
  @ApiOperation({ summary: 'Create diet template' })
  createDiet(@CurrentTenant() tenant: TenantContext, @Body() dto: CreateDietTemplateDto) {
    return this.fitnessService.createDietTemplate(tenant.gymId, dto);
  }

  @Post('assign')
  @RequirePermissions('fitness:write')
  @ApiOperation({ summary: 'Assign workout or diet template to one or more members' })
  assign(@CurrentTenant() tenant: TenantContext, @Body() dto: AssignMemberPlanDto) {
    return this.fitnessService.assignPlans(tenant.gymId, dto);
  }

  @Get('members/:memberId')
  @RequirePermissions('fitness:read')
  @ApiOperation({ summary: 'Get active workout & diet plans for a member' })
  memberPlans(@CurrentTenant() tenant: TenantContext, @Param('memberId') memberId: string) {
    return this.fitnessService.getMemberPlans(tenant.gymId, memberId);
  }

  @Patch('member-plans/:planId')
  @RequirePermissions('fitness:write')
  @ApiOperation({ summary: 'Customize an assigned member plan' })
  customize(
    @CurrentTenant() tenant: TenantContext,
    @Param('planId') planId: string,
    @Body() body: { title?: string; customContent: any },
  ) {
    return this.fitnessService.customizeMemberPlan(
      tenant.gymId,
      planId,
      body.customContent,
      body.title,
    );
  }
}
