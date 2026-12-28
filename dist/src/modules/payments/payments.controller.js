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
exports.PaymentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const payments_service_1 = require("./payments.service");
const payments_dto_1 = require("./dto/payments.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let PaymentsController = class PaymentsController {
    paymentsService;
    constructor(paymentsService) {
        this.paymentsService = paymentsService;
    }
    findAll(tenant, query) {
        return this.paymentsService.findAll(tenant.gymId, query);
    }
    record(tenant, user, dto) {
        return this.paymentsService.recordPayment(tenant.gymId, dto, tenant.gymUserId, user.userId);
    }
    createRazorpayOrder(tenant, dto) {
        return this.paymentsService.createRazorpayOrder(tenant.gymId, dto);
    }
    razorpayWebhook(req, signature) {
        const raw = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body);
        return this.paymentsService.handleRazorpayWebhook(raw, signature);
    }
    listInvoices(tenant) {
        return this.paymentsService.listInvoices(tenant.gymId);
    }
    async downloadInvoicePdf(tenant, id, res) {
        const pdf = await this.paymentsService.generateInvoicePdf(tenant.gymId, id);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="invoice-${id}.pdf"`);
        res.send(pdf);
    }
};
exports.PaymentsController = PaymentsController;
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Get)(),
    (0, auth_decorators_1.RequirePermissions)('payments:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List payments with filters' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, payments_dto_1.ListPaymentsQueryDto]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Post)(),
    (0, auth_decorators_1.RequirePermissions)('payments:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Record payment and auto-generate GST invoice' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, payments_dto_1.RecordPaymentDto]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "record", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Post)('razorpay/order'),
    (0, auth_decorators_1.RequirePermissions)('payments:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Create Razorpay order' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, payments_dto_1.CreateRazorpayOrderDto]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "createRazorpayOrder", null);
__decorate([
    (0, auth_decorators_1.Public)(),
    (0, common_1.Post)('razorpay/webhook'),
    (0, swagger_1.ApiOperation)({ summary: 'Razorpay payment webhook with HMAC signature verification' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('x-razorpay-signature')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "razorpayWebhook", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Get)('invoices'),
    (0, auth_decorators_1.RequirePermissions)('payments:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List GST invoices' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "listInvoices", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Get)('invoices/:id/pdf'),
    (0, auth_decorators_1.RequirePermissions)('payments:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Download GST Invoice PDF' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "downloadInvoicePdf", null);
exports.PaymentsController = PaymentsController = __decorate([
    (0, swagger_1.ApiTags)('Payments & GST Invoices'),
    (0, common_1.Controller)('payments'),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService])
], PaymentsController);
//# sourceMappingURL=payments.controller.js.map