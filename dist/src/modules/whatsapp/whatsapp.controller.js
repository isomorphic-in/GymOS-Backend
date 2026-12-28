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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const whatsapp_service_1 = require("./whatsapp.service");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let WhatsAppController = class WhatsAppController {
    whatsappService;
    constructor(whatsappService) {
        this.whatsappService = whatsappService;
    }
    getConnection(tenant) {
        return this.whatsappService.getConnection(tenant.gymId);
    }
    configure(tenant, dto) {
        return this.whatsappService.configure(tenant.gymId, dto);
    }
    templates() {
        return this.whatsappService.getTemplates();
    }
    send(tenant, dto) {
        return this.whatsappService.sendMessage(tenant.gymId, dto);
    }
    logs(tenant) {
        return this.whatsappService.listLogs(tenant.gymId);
    }
};
exports.WhatsAppController = WhatsAppController;
__decorate([
    (0, common_1.Get)('connection'),
    (0, auth_decorators_1.RequirePermissions)('whatsapp:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get WhatsApp Cloud API connection and automation settings' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], WhatsAppController.prototype, "getConnection", null);
__decorate([
    (0, common_1.Patch)('connection'),
    (0, auth_decorators_1.RequirePermissions)('whatsapp:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Configure WhatsApp Cloud API and automation toggles' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, whatsapp_service_1.ConfigureWhatsAppDto]),
    __metadata("design:returntype", void 0)
], WhatsAppController.prototype, "configure", null);
__decorate([
    (0, common_1.Get)('templates'),
    (0, auth_decorators_1.RequirePermissions)('whatsapp:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get WhatsApp message templates' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WhatsAppController.prototype, "templates", null);
__decorate([
    (0, common_1.Post)('send'),
    (0, auth_decorators_1.RequirePermissions)('whatsapp:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Send WhatsApp via Cloud API or generate manual click-to-chat URL' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, whatsapp_service_1.SendWhatsAppDto]),
    __metadata("design:returntype", void 0)
], WhatsAppController.prototype, "send", null);
__decorate([
    (0, common_1.Get)('logs'),
    (0, auth_decorators_1.RequirePermissions)('whatsapp:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List WhatsApp messaging logs' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], WhatsAppController.prototype, "logs", null);
exports.WhatsAppController = WhatsAppController = __decorate([
    (0, swagger_1.ApiTags)('WhatsApp'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('whatsapp'),
    __metadata("design:paramtypes", [whatsapp_service_1.WhatsAppService])
], WhatsAppController);
//# sourceMappingURL=whatsapp.controller.js.map