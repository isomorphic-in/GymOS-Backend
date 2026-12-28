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
exports.FitnessController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const fitness_service_1 = require("./fitness.service");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let FitnessController = class FitnessController {
    fitnessService;
    constructor(fitnessService) {
        this.fitnessService = fitnessService;
    }
    listWorkouts(tenant) {
        return this.fitnessService.listWorkoutTemplates(tenant.gymId);
    }
    createWorkout(tenant, dto) {
        return this.fitnessService.createWorkoutTemplate(tenant.gymId, dto);
    }
    listDiets(tenant) {
        return this.fitnessService.listDietTemplates(tenant.gymId);
    }
    createDiet(tenant, dto) {
        return this.fitnessService.createDietTemplate(tenant.gymId, dto);
    }
    assign(tenant, dto) {
        return this.fitnessService.assignPlans(tenant.gymId, dto);
    }
    memberPlans(tenant, memberId) {
        return this.fitnessService.getMemberPlans(tenant.gymId, memberId);
    }
    customize(tenant, planId, body) {
        return this.fitnessService.customizeMemberPlan(tenant.gymId, planId, body.customContent, body.title);
    }
};
exports.FitnessController = FitnessController;
__decorate([
    (0, common_1.Get)('workouts'),
    (0, auth_decorators_1.RequirePermissions)('fitness:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List workout templates' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], FitnessController.prototype, "listWorkouts", null);
__decorate([
    (0, common_1.Post)('workouts'),
    (0, auth_decorators_1.RequirePermissions)('fitness:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Create workout template' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, fitness_service_1.CreateWorkoutTemplateDto]),
    __metadata("design:returntype", void 0)
], FitnessController.prototype, "createWorkout", null);
__decorate([
    (0, common_1.Get)('diets'),
    (0, auth_decorators_1.RequirePermissions)('fitness:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List diet templates' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], FitnessController.prototype, "listDiets", null);
__decorate([
    (0, common_1.Post)('diets'),
    (0, auth_decorators_1.RequirePermissions)('fitness:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Create diet template' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, fitness_service_1.CreateDietTemplateDto]),
    __metadata("design:returntype", void 0)
], FitnessController.prototype, "createDiet", null);
__decorate([
    (0, common_1.Post)('assign'),
    (0, auth_decorators_1.RequirePermissions)('fitness:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Assign workout or diet template to one or more members' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, fitness_service_1.AssignMemberPlanDto]),
    __metadata("design:returntype", void 0)
], FitnessController.prototype, "assign", null);
__decorate([
    (0, common_1.Get)('members/:memberId'),
    (0, auth_decorators_1.RequirePermissions)('fitness:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get active workout & diet plans for a member' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('memberId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FitnessController.prototype, "memberPlans", null);
__decorate([
    (0, common_1.Patch)('member-plans/:planId'),
    (0, auth_decorators_1.RequirePermissions)('fitness:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Customize an assigned member plan' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('planId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], FitnessController.prototype, "customize", null);
exports.FitnessController = FitnessController = __decorate([
    (0, swagger_1.ApiTags)('Workout & Diet Plans'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('fitness'),
    __metadata("design:paramtypes", [fitness_service_1.FitnessService])
], FitnessController);
//# sourceMappingURL=fitness.controller.js.map