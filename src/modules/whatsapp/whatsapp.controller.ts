import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ConfigureWhatsAppDto,
  SendWhatsAppDto,
  WhatsAppService,
} from './whatsapp.service';
import { CurrentTenant, TenantContext } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/auth.decorators';

@ApiTags('WhatsApp')
@ApiBearerAuth()
@ApiHeader({ name: 'x-gym-id', required: true })
@Controller('whatsapp')
export class WhatsAppController {
  constructor(private readonly whatsappService: WhatsAppService) {}

  @Get('connection')
  @RequirePermissions('whatsapp:read')
  @ApiOperation({ summary: 'Get WhatsApp Cloud API connection and automation settings' })
  getConnection(@CurrentTenant() tenant: TenantContext) {
    return this.whatsappService.getConnection(tenant.gymId);
  }

  @Patch('connection')
  @RequirePermissions('whatsapp:write')
  @ApiOperation({ summary: 'Configure WhatsApp Cloud API and automation toggles' })
  configure(@CurrentTenant() tenant: TenantContext, @Body() dto: ConfigureWhatsAppDto) {
    return this.whatsappService.configure(tenant.gymId, dto);
  }

  @Get('templates')
  @RequirePermissions('whatsapp:read')
  @ApiOperation({ summary: 'Get WhatsApp message templates' })
  templates() {
    return this.whatsappService.getTemplates();
  }

  @Post('send')
  @RequirePermissions('whatsapp:write')
  @ApiOperation({ summary: 'Send WhatsApp via Cloud API or generate manual click-to-chat URL' })
  send(@CurrentTenant() tenant: TenantContext, @Body() dto: SendWhatsAppDto) {
    return this.whatsappService.sendMessage(tenant.gymId, dto);
  }

  @Get('logs')
  @RequirePermissions('whatsapp:read')
  @ApiOperation({ summary: 'List WhatsApp messaging logs' })
  logs(@CurrentTenant() tenant: TenantContext) {
    return this.whatsappService.listLogs(tenant.gymId);
  }
}
