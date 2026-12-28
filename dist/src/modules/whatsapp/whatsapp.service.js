"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WhatsAppService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppService = exports.SendWhatsAppDto = exports.ConfigureWhatsAppDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const prisma_service_1 = require("../../prisma/prisma.service");
class ConfigureWhatsAppDto {
    phoneNumberId;
    wabaId;
    accessToken;
    isConnected;
    autoWelcome;
    autoTrialRemind;
    autoReceipt;
    autoRenewal;
    autoWinBack;
    autoOwnerSummary;
}
exports.ConfigureWhatsAppDto = ConfigureWhatsAppDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConfigureWhatsAppDto.prototype, "phoneNumberId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConfigureWhatsAppDto.prototype, "wabaId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConfigureWhatsAppDto.prototype, "accessToken", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ConfigureWhatsAppDto.prototype, "isConnected", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ConfigureWhatsAppDto.prototype, "autoWelcome", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ConfigureWhatsAppDto.prototype, "autoTrialRemind", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ConfigureWhatsAppDto.prototype, "autoReceipt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ConfigureWhatsAppDto.prototype, "autoRenewal", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ConfigureWhatsAppDto.prototype, "autoWinBack", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], ConfigureWhatsAppDto.prototype, "autoOwnerSummary", void 0);
class SendWhatsAppDto {
    recipientPhone;
    body;
    templateKey;
    manualClickToChat = false;
}
exports.SendWhatsAppDto = SendWhatsAppDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SendWhatsAppDto.prototype, "recipientPhone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SendWhatsAppDto.prototype, "body", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SendWhatsAppDto.prototype, "templateKey", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], SendWhatsAppDto.prototype, "manualClickToChat", void 0);
let WhatsAppService = WhatsAppService_1 = class WhatsAppService {
    prisma;
    logger = new common_1.Logger(WhatsAppService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    getConnection(gymId) {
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
    configure(gymId, dto) {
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
    async sendMessage(gymId, dto) {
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
            const resp = await fetch(`https://graph.facebook.com/${apiVer}/${conn.phoneNumberId}/messages`, {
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
            });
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
        }
        catch (err) {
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
    listLogs(gymId) {
        return this.prisma.messageLog.findMany({
            where: { gymId },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
    }
};
exports.WhatsAppService = WhatsAppService;
exports.WhatsAppService = WhatsAppService = WhatsAppService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WhatsAppService);
//# sourceMappingURL=whatsapp.service.js.map