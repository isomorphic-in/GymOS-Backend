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
exports.GymController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const swagger_1 = require("@nestjs/swagger");
const gym_service_1 = require("./gym.service");
const gym_dto_1 = require("./dto/gym.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let GymController = class GymController {
    gymService;
    constructor(gymService) {
        this.gymService = gymService;
    }
    getProfile(tenant) {
        return this.gymService.getGymProfile(tenant.gymId);
    }
    updateProfile(tenant, user, dto) {
        return this.gymService.updateGymProfile(tenant.gymId, dto, user.userId);
    }
    updateSettings(tenant, user, dto) {
        return this.gymService.updateSettings(tenant.gymId, dto, user.userId);
    }
    getChecklist(tenant) {
        return this.gymService.getOnboardingChecklist(tenant.gymId);
    }
    getStaff(tenant) {
        return this.gymService.getStaff(tenant.gymId);
    }
    inviteStaff(tenant, user, dto) {
        return this.gymService.inviteStaff(tenant.gymId, dto, user.userId);
    }
    toggleStaffStatus(tenant, gymUserId, body) {
        return this.gymService.toggleStaffStatus(tenant.gymId, gymUserId, body.isActive);
    }
    downloadTemplate() {
        return this.gymService.getImportTemplateCsv();
    }
    previewImport(tenant, file) {
        return this.gymService.previewImportFile(tenant.gymId, file);
    }
    commitImport(tenant, user, dto) {
        return this.gymService.commitImport(tenant.gymId, dto, user.userId);
    }
};
exports.GymController = GymController;
__decorate([
    (0, common_1.Get)('profile'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current gym profile and settings' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Patch)('profile'),
    (0, auth_decorators_1.RequirePermissions)('gym:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Update gym profile (Onboarding Step 2 & 7)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, gym_dto_1.UpdateGymProfileDto]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Patch)('settings'),
    (0, auth_decorators_1.RequirePermissions)('settings:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Update gym GST, Razorpay, and operational settings' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, gym_dto_1.UpdateGymSettingsDto]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "updateSettings", null);
__decorate([
    (0, common_1.Get)('onboarding/checklist'),
    (0, swagger_1.ApiOperation)({ summary: 'Get onboarding completion checklist & reception QR token' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "getChecklist", null);
__decorate([
    (0, common_1.Get)('staff'),
    (0, auth_decorators_1.RequirePermissions)('staff:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List gym staff' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "getStaff", null);
__decorate([
    (0, common_1.Post)('staff/invite'),
    (0, auth_decorators_1.RequirePermissions)('staff:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Invite staff member (Onboarding Step 5)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, gym_dto_1.InviteStaffDto]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "inviteStaff", null);
__decorate([
    (0, common_1.Patch)('staff/:gymUserId/status'),
    (0, auth_decorators_1.RequirePermissions)('staff:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Activate or deactivate staff member' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('gymUserId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "toggleStaffStatus", null);
__decorate([
    (0, auth_decorators_1.Public)(),
    (0, common_1.Get)('import/template'),
    (0, common_1.Header)('Content-Type', 'text/csv'),
    (0, common_1.Header)('Content-Disposition', 'attachment; filename="gymos-member-import-template.csv"'),
    (0, swagger_1.ApiOperation)({ summary: 'Download sample CSV template for member import' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], GymController.prototype, "downloadTemplate", null);
__decorate([
    (0, common_1.Post)('import/preview'),
    (0, auth_decorators_1.RequirePermissions)('members:write'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload CSV/Excel for automatic column detection and preview' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "previewImport", null);
__decorate([
    (0, common_1.Post)('import/commit'),
    (0, auth_decorators_1.RequirePermissions)('members:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Commit mapped member import rows' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, gym_dto_1.CommitImportDto]),
    __metadata("design:returntype", void 0)
], GymController.prototype, "commitImport", null);
exports.GymController = GymController = __decorate([
    (0, swagger_1.ApiTags)('Gym & Onboarding'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('gym'),
    __metadata("design:paramtypes", [gym_service_1.GymService])
], GymController);
//# sourceMappingURL=gym.controller.js.map