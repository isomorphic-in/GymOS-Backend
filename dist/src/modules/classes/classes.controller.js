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
exports.ClassesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const classes_service_1 = require("./classes.service");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
let ClassesController = class ClassesController {
    classesService;
    constructor(classesService) {
        this.classesService = classesService;
    }
    list(tenant) {
        return this.classesService.listClasses(tenant.gymId);
    }
    create(tenant, dto) {
        return this.classesService.createClass(tenant.gymId, dto);
    }
    book(tenant, id, dto) {
        return this.classesService.bookClass(tenant.gymId, id, dto);
    }
    bookings(tenant, id, sessionDate) {
        return this.classesService.listSessionBookings(tenant.gymId, id, sessionDate);
    }
    cancel(tenant, bookingId) {
        return this.classesService.cancelBooking(tenant.gymId, bookingId);
    }
    attend(tenant, bookingId) {
        return this.classesService.markAttendance(tenant.gymId, bookingId);
    }
};
exports.ClassesController = ClassesController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.RequirePermissions)('classes:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List weekly class timetable' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.RequirePermissions)('classes:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a class in timetable' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, classes_service_1.CreateClassDto]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/book'),
    (0, auth_decorators_1.RequirePermissions)('classes:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Book a class session (auto-waitlists when full)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, classes_service_1.BookClassDto]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "book", null);
__decorate([
    (0, common_1.Get)(':id/bookings'),
    (0, auth_decorators_1.RequirePermissions)('classes:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List bookings and waitlist for a class session' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Query)('sessionDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "bookings", null);
__decorate([
    (0, common_1.Patch)('bookings/:bookingId/cancel'),
    (0, auth_decorators_1.RequirePermissions)('classes:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel booking and promote next waitlisted member' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('bookingId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "cancel", null);
__decorate([
    (0, common_1.Patch)('bookings/:bookingId/attend'),
    (0, auth_decorators_1.RequirePermissions)('classes:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Mark member as attended in class' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Param)('bookingId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ClassesController.prototype, "attend", null);
exports.ClassesController = ClassesController = __decorate([
    (0, swagger_1.ApiTags)('Classes & Waitlist'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Controller)('classes'),
    __metadata("design:paramtypes", [classes_service_1.ClassesService])
], ClassesController);
//# sourceMappingURL=classes.controller.js.map