import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MembersService } from './members.service';
import {
  CreateMemberDto,
  ListMembersQueryDto,
  RenewMembershipDto,
  UpdateMemberDto,
} from './dto/members.dto';
import {
  AuthUser,
  CurrentTenant,
  CurrentUser,
  TenantContext,
} from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Members')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get()
  @RequirePermissions('members:read')
  @ApiOperation({ summary: 'List members with search, status, and trainer filters' })
  findAll(@CurrentTenant() tenant: TenantContext, @Query() query: ListMembersQueryDto) {
    return this.membersService.findAll(tenant.gymId, query);
  }

  @Get('at-risk')
  @RequirePermissions('members:read')
  @ApiOperation({ summary: 'List inactive at-risk members (7, 14, or 21 days)' })
  getAtRisk(@CurrentTenant() tenant: TenantContext, @Query('days') days?: string) {
    return this.membersService.getAtRiskMembers(tenant.gymId, Number(days) || 7);
  }

  @Get('renewals-due')
  @RequirePermissions('members:read')
  @ApiOperation({ summary: 'List memberships expiring within N days (default 7)' })
  getRenewalsDue(@CurrentTenant() tenant: TenantContext, @Query('days') days?: string) {
    return this.membersService.getRenewalsDue(tenant.gymId, Number(days) || 7);
  }

  @Get(':id')
  @RequirePermissions('members:read')
  @ApiOperation({ summary: 'Get full member profile' })
  findOne(@CurrentTenant() tenant: TenantContext, @Param('id') id: string) {
    return this.membersService.findOne(tenant.gymId, id);
  }

  @Post()
  @RequirePermissions('members:write')
  @ApiOperation({ summary: 'Register a new gym member' })
  create(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateMemberDto,
  ) {
    return this.membersService.create(tenant.gymId, dto, tenant.gymUserId, user.userId);
  }

  @Patch(':id')
  @RequirePermissions('members:write')
  @ApiOperation({ summary: 'Update member profile or status (Active/Frozen/Cancelled)' })
  update(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateMemberDto,
  ) {
    return this.membersService.update(tenant.gymId, id, dto, user.userId);
  }

  @Post(':id/renew')
  @RequirePermissions('members:write')
  @ApiOperation({ summary: 'Renew member subscription and record payment' })
  renew(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: RenewMembershipDto,
  ) {
    return this.membersService.renew(tenant.gymId, id, dto, tenant.gymUserId, user.userId);
  }
}
