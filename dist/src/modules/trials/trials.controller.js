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
exports.TrialsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const trials_service_1 = require("./trials.service");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let TrialsController = class TrialsController {
    trialsService;
    constructor(trialsService) {
        this.trialsService = trialsService;
    }
    listSlots(tenant) {
        return this.trialsService.listSlots(tenant.gymId);
    }
    createSlot(tenant, dto) {
        return this.trialsService.createSlot(tenant.gymId, dto);
    }
    listBookings(tenant, date) {
        return this.trialsService.listBookings(tenant.gymId, date);
    }
    book(tenant, dto) {
        return this.trialsService.bookTrial(tenant.gymId, dto);
    }
    update(tenant, id, dto) {
        return this.trialsService.updateStatus(tenant.gymId, id, dto);
    }
};
exports.TrialsController = TrialsController;
__decorate([
    (0, common_1.Get)('slots'),
    (0, auth_decorators_1.RequirePermissions)('trials:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List trial slots' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TrialsController.prototype, "listSlots", null);
__decorate([
    (0, common_1.Post)('slots'),
    (0, auth_decorators_1.RequirePermissions)('trials:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Create trial slot' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, trials_service_1.CreateTrialSlotDto]),
    __metadata("design:returntype", void 0)
], TrialsController.prototype, "createSlot", null);
__decorate([
    (0, common_1.Get)('bookings'),
    (0, auth_decorators_1.RequirePermissions)('trials:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List trial bookings' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TrialsController.prototype, "listBookings", null);
__decorate([
    (0, common_1.Post)('bookings'),
    (0, auth_decorators_1.RequirePermissions)('trials:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Book trial slot (transactional capacity check)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, trials_service_1.BookTrialDto]),
    __metadata("design:returntype", void 0)
], TrialsController.prototype, "book", null);
__decorate([
    (0, common_1.Patch)('bookings/:id'),
    (0, auth_decorators_1.RequirePermissions)('trials:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Confirm, cancel, reschedule, or mark show-up' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, trials_service_1.UpdateTrialStatusDto]),
    __metadata("design:returntype", void 0)
], TrialsController.prototype, "update", null);
exports.TrialsController = TrialsController = __decorate([
    (0, swagger_1.ApiTags)('Trial Bookings'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('trials'),
    __metadata("design:paramtypes", [trials_service_1.TrialsService])
], TrialsController);
//# sourceMappingURL=trials.controller.js.map