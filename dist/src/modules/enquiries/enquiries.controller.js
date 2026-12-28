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
exports.EnquiriesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const enquiries_service_1 = require("./enquiries.service");
const enquiries_dto_1 = require("./dto/enquiries.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let EnquiriesController = class EnquiriesController {
    enquiriesService;
    constructor(enquiriesService) {
        this.enquiriesService = enquiriesService;
    }
    findAll(tenant, query) {
        return this.enquiriesService.findAll(tenant.gymId, query);
    }
    getQueue(tenant) {
        return this.enquiriesService.getFollowUpQueue(tenant.gymId);
    }
    create(tenant, dto) {
        return this.enquiriesService.create(tenant.gymId, dto);
    }
    update(tenant, id, dto) {
        return this.enquiriesService.update(tenant.gymId, id, dto);
    }
    logFollowUp(tenant, id, dto) {
        return this.enquiriesService.logFollowUp(tenant.gymId, id, tenant.gymUserId, dto);
    }
};
exports.EnquiriesController = EnquiriesController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.RequirePermissions)('enquiries:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List enquiries ordered by lead score' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, enquiries_dto_1.ListEnquiriesQueryDto]),
    __metadata("design:returntype", void 0)
], EnquiriesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('followups/queue'),
    (0, auth_decorators_1.RequirePermissions)('enquiries:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get prioritized daily follow-up call list' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], EnquiriesController.prototype, "getQueue", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.RequirePermissions)('enquiries:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new enquiry with lead scoring' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, enquiries_dto_1.CreateEnquiryDto]),
    __metadata("design:returntype", void 0)
], EnquiriesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, auth_decorators_1.RequirePermissions)('enquiries:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Update enquiry stage, score, or assignee' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, enquiries_dto_1.UpdateEnquiryDto]),
    __metadata("design:returntype", void 0)
], EnquiriesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/followups'),
    (0, auth_decorators_1.RequirePermissions)('enquiries:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Log follow-up and schedule next follow-up' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, enquiries_dto_1.LogFollowUpDto]),
    __metadata("design:returntype", void 0)
], EnquiriesController.prototype, "logFollowUp", null);
exports.EnquiriesController = EnquiriesController = __decorate([
    (0, swagger_1.ApiTags)('Enquiries & Follow-ups'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('enquiries'),
    __metadata("design:paramtypes", [enquiries_service_1.EnquiriesService])
], EnquiriesController);
//# sourceMappingURL=enquiries.controller.js.map