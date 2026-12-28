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
exports.SuperAdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const super_admin_service_1 = require("./super-admin.service");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let SuperAdminController = class SuperAdminController {
    superAdminService;
    constructor(superAdminService) {
        this.superAdminService = superAdminService;
    }
    stats() {
        return this.superAdminService.getPlatformStats();
    }
    listGyms() {
        return this.superAdminService.listGyms();
    }
    createGym(user, dto) {
        return this.superAdminService.createGymWithOwner(dto, user.userId);
    }
    updateGym(user, id, dto) {
        return this.superAdminService.updateGym(id, dto, user.userId);
    }
    resetPassword(user, id, body) {
        return this.superAdminService.resetOwnerPassword(id, body.newPassword, user.userId);
    }
    listPlans() {
        return this.superAdminService.listSaasPlans();
    }
    createPlan(dto) {
        return this.superAdminService.createSaasPlan(dto);
    }
    auditLogs() {
        return this.superAdminService.listAuditLogs();
    }
    listEnquiries() {
        return this.superAdminService.listPlatformEnquiries();
    }
    approveEnquiry(user, id, body) {
        return this.superAdminService.approveEnquiry(id, body, user.userId, body.appDownloadUrl);
    }
    updateEnquiry(id, body) {
        return this.superAdminService.updateEnquiryStatus(id, body.status);
    }
    appQr(body) {
        return this.superAdminService.getAppDownloadQr(body?.url);
    }
};
exports.SuperAdminController = SuperAdminController;
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get platform-wide SaaS metrics and analytics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "stats", null);
__decorate([
    (0, common_1.Get)('gyms'),
    (0, swagger_1.ApiOperation)({ summary: 'List all gyms on the platform' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "listGyms", null);
__decorate([
    (0, common_1.Post)('gyms'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new gym and owner account' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, super_admin_service_1.SuperAdminCreateGymDto]),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "createGym", null);
__decorate([
    (0, common_1.Patch)('gyms/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Edit gym, suspend/activate, or change SaaS plan' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, super_admin_service_1.SuperAdminUpdateGymDto]),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "updateGym", null);
__decorate([
    (0, common_1.Post)('gyms/:id/reset-owner-password'),
    (0, swagger_1.ApiOperation)({ summary: 'Securely reset gym owner password' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Get)('plans'),
    (0, swagger_1.ApiOperation)({ summary: 'List SaaS subscription plans' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "listPlans", null);
__decorate([
    (0, common_1.Post)('plans'),
    (0, swagger_1.ApiOperation)({ summary: 'Create SaaS subscription plan' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [super_admin_service_1.CreateSaasPlanDto]),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "createPlan", null);
__decorate([
    (0, common_1.Get)('audit-logs'),
    (0, swagger_1.ApiOperation)({ summary: 'List platform audit logs' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "auditLogs", null);
__decorate([
    (0, common_1.Get)('enquiries'),
    (0, swagger_1.ApiOperation)({ summary: 'List gym onboarding enquiries submitted from app' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "listEnquiries", null);
__decorate([
    (0, common_1.Post)('enquiries/:id/approve'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve enquiry, create gym + owner credentials + app QR' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "approveEnquiry", null);
__decorate([
    (0, common_1.Patch)('enquiries/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update enquiry status (CONTACTED, REJECTED)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "updateEnquiry", null);
__decorate([
    (0, common_1.Post)('app-qr'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate QR code for gym owners to download the app' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SuperAdminController.prototype, "appQr", null);
exports.SuperAdminController = SuperAdminController = __decorate([
    (0, swagger_1.ApiTags)('Super Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, auth_decorators_1.SuperAdminOnly)(),
    (0, common_1.Controller)('super-admin'),
    __metadata("design:paramtypes", [super_admin_service_1.SuperAdminService])
], SuperAdminController);
//# sourceMappingURL=super-admin.controller.js.map