import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BookClassDto, ClassesService, CreateClassDto } from './classes.service';
import { CurrentTenant, TenantContext } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('Classes & Waitlist')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  @RequirePermissions('classes:read')
  @ApiOperation({ summary: 'List weekly class timetable' })
  list(@CurrentTenant() tenant: TenantContext) {
    return this.classesService.listClasses(tenant.gymId);
  }

  @Post()
  @RequirePermissions('classes:write')
  @ApiOperation({ summary: 'Create a class in timetable' })
  create(@CurrentTenant() tenant: TenantContext, @Body() dto: CreateClassDto) {
    return this.classesService.createClass(tenant.gymId, dto);
  }

  @Post(':id/book')
  @RequirePermissions('classes:read')
  @ApiOperation({ summary: 'Book a class session (auto-waitlists when full)' })
  book(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Body() dto: BookClassDto,
  ) {
    return this.classesService.bookClass(tenant.gymId, id, dto);
  }

  @Get(':id/bookings')
  @RequirePermissions('classes:read')
  @ApiOperation({ summary: 'List bookings and waitlist for a class session' })
  bookings(
    @CurrentTenant() tenant: TenantContext,
    @Param('id') id: string,
    @Query('sessionDate') sessionDate: string,
  ) {
    return this.classesService.listSessionBookings(tenant.gymId, id, sessionDate);
  }

  @Patch('bookings/:bookingId/cancel')
  @RequirePermissions('classes:read')
  @ApiOperation({ summary: 'Cancel booking and promote next waitlisted member' })
  cancel(@CurrentTenant() tenant: TenantContext, @Param('bookingId') bookingId: string) {
    return this.classesService.cancelBooking(tenant.gymId, bookingId);
  }

  @Patch('bookings/:bookingId/attend')
  @RequirePermissions('classes:write')
  @ApiOperation({ summary: 'Mark member as attended in class' })
  attend(@CurrentTenant() tenant: TenantContext, @Param('bookingId') bookingId: string) {
    return this.classesService.markAttendance(tenant.gymId, bookingId);
  }
}
