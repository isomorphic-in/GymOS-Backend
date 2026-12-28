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
exports.MarketingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const marketing_service_1 = require("./marketing.service");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let MarketingController = class MarketingController {
    marketingService;
    constructor(marketingService) {
        this.marketingService = marketingService;
    }
    listReferrals(tenant) {
        return this.marketingService.listReferrals(tenant.gymId);
    }
    createReferral(tenant, dto) {
        return this.marketingService.createReferral(tenant.gymId, dto);
    }
    listTestimonials(tenant) {
        return this.marketingService.listTestimonials(tenant.gymId);
    }
    createTestimonial(tenant, dto) {
        return this.marketingService.createTestimonial(tenant.gymId, dto);
    }
    publish(tenant, id, body) {
        return this.marketingService.publishTestimonial(tenant.gymId, id, body.publish);
    }
    creatives(tenant) {
        return this.marketingService.getCreativeTemplates(tenant.gymId);
    }
};
exports.MarketingController = MarketingController;
__decorate([
    (0, common_1.Get)('referrals'),
    (0, auth_decorators_1.RequirePermissions)('marketing:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List referrals' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MarketingController.prototype, "listReferrals", null);
__decorate([
    (0, common_1.Post)('referrals'),
    (0, auth_decorators_1.RequirePermissions)('marketing:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Create referral entry' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, marketing_service_1.CreateReferralDto]),
    __metadata("design:returntype", void 0)
], MarketingController.prototype, "createReferral", null);
__decorate([
    (0, common_1.Get)('testimonials'),
    (0, auth_decorators_1.RequirePermissions)('marketing:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List testimonials' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MarketingController.prototype, "listTestimonials", null);
__decorate([
    (0, common_1.Post)('testimonials'),
    (0, auth_decorators_1.RequirePermissions)('marketing:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Create testimonial with consent flag' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, marketing_service_1.CreateTestimonialDto]),
    __metadata("design:returntype", void 0)
], MarketingController.prototype, "createTestimonial", null);
__decorate([
    (0, common_1.Patch)('testimonials/:id/publish'),
    (0, auth_decorators_1.RequirePermissions)('marketing:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Publish or unpublish testimonial (requires consent)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], MarketingController.prototype, "publish", null);
__decorate([
    (0, common_1.Get)('creatives'),
    (0, auth_decorators_1.RequirePermissions)('marketing:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get social media creative templates' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MarketingController.prototype, "creatives", null);
exports.MarketingController = MarketingController = __decorate([
    (0, swagger_1.ApiTags)('Marketing & Referrals'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('marketing'),
    __metadata("design:paramtypes", [marketing_service_1.MarketingService])
], MarketingController);
//# sourceMappingURL=marketing.controller.js.map