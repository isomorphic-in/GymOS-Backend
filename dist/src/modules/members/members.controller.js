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
exports.MembersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const members_service_1 = require("./members.service");
const members_dto_1 = require("./dto/members.dto");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let MembersController = class MembersController {
    membersService;
    constructor(membersService) {
        this.membersService = membersService;
    }
    findAll(tenant, query) {
        return this.membersService.findAll(tenant.gymId, query);
    }
    getAtRisk(tenant, days) {
        return this.membersService.getAtRiskMembers(tenant.gymId, Number(days) || 7);
    }
    getRenewalsDue(tenant, days) {
        return this.membersService.getRenewalsDue(tenant.gymId, Number(days) || 7);
    }
    findOne(tenant, id) {
        return this.membersService.findOne(tenant.gymId, id);
    }
    create(tenant, user, dto) {
        return this.membersService.create(tenant.gymId, dto, tenant.gymUserId, user.userId);
    }
    update(tenant, user, id, dto) {
        return this.membersService.update(tenant.gymId, id, dto, user.userId);
    }
    renew(tenant, user, id, dto) {
        return this.membersService.renew(tenant.gymId, id, dto, tenant.gymUserId, user.userId);
    }
};
exports.MembersController = MembersController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.RequirePermissions)('members:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List members with search, status, and trainer filters' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, members_dto_1.ListMembersQueryDto]),
    __metadata("design:returntype", void 0)
], MembersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('at-risk'),
    (0, auth_decorators_1.RequirePermissions)('members:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List inactive at-risk members (7, 14, or 21 days)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MembersController.prototype, "getAtRisk", null);
__decorate([
    (0, common_1.Get)('renewals-due'),
    (0, auth_decorators_1.RequirePermissions)('members:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List memberships expiring within N days (default 7)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MembersController.prototype, "getRenewalsDue", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, auth_decorators_1.RequirePermissions)('members:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get full member profile' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MembersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.RequirePermissions)('members:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Register a new gym member' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, members_dto_1.CreateMemberDto]),
    __metadata("design:returntype", void 0)
], MembersController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, auth_decorators_1.RequirePermissions)('members:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Update member profile or status (Active/Frozen/Cancelled)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Param)('id')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, members_dto_1.UpdateMemberDto]),
    __metadata("design:returntype", void 0)
], MembersController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/renew'),
    (0, auth_decorators_1.RequirePermissions)('members:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Renew member subscription and record payment' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Param)('id')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, members_dto_1.RenewMembershipDto]),
    __metadata("design:returntype", void 0)
], MembersController.prototype, "renew", null);
exports.MembersController = MembersController = __decorate([
    (0, swagger_1.ApiTags)('Members'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('members'),
    __metadata("design:paramtypes", [members_service_1.MembersService])
], MembersController);
//# sourceMappingURL=members.controller.js.map