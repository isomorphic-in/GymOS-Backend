import { Injectable, Logger } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { PrismaService } from '../../prisma/prisma.service';

export class ConfigureWhatsAppDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phoneNumberId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  wabaId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accessToken?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isConnected?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoWelcome?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoTrialRemind?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoReceipt?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoRenewal?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoWinBack?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoOwnerSummary?: boolean;
}

export class SendWhatsAppDto {
  @ApiProperty()
  @IsString()
  recipientPhone: string;

  @ApiProperty()
  @IsString()
  body: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  templateKey?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  manualClickToChat?: boolean = false;
}

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(private prisma: PrismaService) {}

  getConnection(gymId: string) {
    return this.prisma.whatsAppConnection.findUnique({
      where: { gymId },
      select: {
        id: true,
        gymId: true,
        phoneNumberId: true,
        wabaId: true,
        isConnected: true,
        autoWelcome: true,
        autoTrialRemind: true,
        autoReceipt: true,
        autoRenewal: true,
        autoWinBack: true,
        autoOwnerSummary: true,
        updatedAt: true,
      },
    });
  }

  configure(gymId: string, dto: ConfigureWhatsAppDto) {
    const { accessToken, ...rest } = dto;
    return this.prisma.whatsAppConnection.upsert({
      where: { gymId },
      update: {
        ...rest,
        ...(accessToken ? { accessTokenEnc: accessToken } : {}),
      },
      create: {
        gymId,
        ...rest,
        ...(accessToken ? { accessTokenEnc: accessToken } : {}),
      },
    });
  }

  getTemplates() {
    return [
      {
        key: 'followup',
        label: 'Lead Follow-up',
        body: 'Hi {{name}}, thank you for enquiring at {{gymName}}! Would you like to book a free trial session this week?',
      },
      {
        key: 'trial_reminder',
        label: 'Trial Reminder',
        body: 'Hi {{name}}, your trial session at {{gymName}} is scheduled for {{time}}. See you at the gym!',
      },
      {
        key: 'renewal_reminder',
        label: 'Renewal Reminder',
        body: 'Hi {{name}}, your {{gymName}} membership expires on {{date}}. Renew today to keep your streak going!',
      },
      {
        key: 'payment_reminder',
        label: 'Payment Dues Reminder',
        body: 'Hi {{name}}, gentle reminder of your pending balance of INR {{amount}} at {{gymName}}.',
      },
      {
        key: 'faq_info',
        label: 'Fees, Timings & Location',
        body: 'Welcome to {{gymName}}! Timings: {{timings}}. Address: {{address}}. Reply TRIAL to book a free trial!',
      },
    ];
  }

  async sendMessage(gymId: string, dto: SendWhatsAppDto) {
    const cleanPhone = dto.recipientPhone.replace(/[^0-9]/g, '');
    const normalizedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const clickToChatUrl = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(dto.body)}`;

    const conn = await this.prisma.whatsAppConnection.findUnique({ where: { gymId } });

    if (dto.manualClickToChat || !conn?.isConnected || !conn.accessTokenEnc || !conn.phoneNumberId) {
      const log = await this.prisma.messageLog.create({
        data: {
          gymId,
          recipient: normalizedPhone,
          channel: 'WHATSAPP_MANUAL',
          templateKey: dto.templateKey,
          body: dto.body,
          status: 'SENT',
        },
      });
      return { mode: 'MANUAL', clickToChatUrl, log };
    }

    try {
      const apiVer = process.env.WHATSAPP_API_VERSION || 'v20.0';
      const resp = await fetch(
        `https://graph.facebook.com/${apiVer}/${conn.phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${conn.accessTokenEnc}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: normalizedPhone,
            type: 'text',
            text: { body: dto.body },
          }),
        },
      );
      const data = await resp.json();
      const log = await this.prisma.messageLog.create({
        data: {
          gymId,
          recipient: normalizedPhone,
          channel: 'WHATSAPP_CLOUD',
          templateKey: dto.templateKey,
          body: dto.body,
          status: resp.ok ? 'SENT' : 'FAILED',
          externalId: data?.messages?.[0]?.id,
          error: resp.ok ? null : JSON.stringify(data),
        },
      });
      return { mode: 'CLOUD_API', clickToChatUrl, log };
    } catch (err: any) {
      this.logger.error(`WhatsApp Cloud API failed: ${err.message}`);
      const log = await this.prisma.messageLog.create({
        data: {
          gymId,
          recipient: normalizedPhone,
          channel: 'WHATSAPP_CLOUD',
          templateKey: dto.templateKey,
          body: dto.body,
          status: 'FAILED',
          error: err.message,
        },
      });
      return { mode: 'CLOUD_API', clickToChatUrl, log };
    }
  }

  listLogs(gymId: string) {
    return this.prisma.messageLog.findMany({
      where: { gymId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
