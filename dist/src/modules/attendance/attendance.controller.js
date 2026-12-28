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
exports.AttendanceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const attendance_service_1 = require("./attendance.service");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const auth_decorators_1 = require("../../common/decorators/auth.decorators");
class QrCheckInDto {
    qrToken;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], QrCheckInDto.prototype, "qrToken", void 0);
class ManualCheckInDto {
    memberId;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ManualCheckInDto.prototype, "memberId", void 0);
let AttendanceController = class AttendanceController {
    attendanceService;
    constructor(attendanceService) {
        this.attendanceService = attendanceService;
    }
    receptionQr(displayToken) {
        return this.attendanceService.generateReceptionQrByDisplayToken(displayToken);
    }
    getQr(tenant) {
        return this.attendanceService.generateRotatingQr(tenant.gymId);
    }
    qrCheckIn(tenant, user, dto) {
        return this.attendanceService.checkInByQr(tenant.gymId, user.userId, dto.qrToken);
    }
    manualCheckIn(tenant, dto) {
        return this.attendanceService.manualCheckIn(tenant.gymId, dto.memberId);
    }
    list(tenant, date) {
        return this.attendanceService.listAttendance(tenant.gymId, date);
    }
};
exports.AttendanceController = AttendanceController;
__decorate([
    (0, auth_decorators_1.Public)(),
    (0, common_1.Get)('reception/:displayToken'),
    (0, swagger_1.ApiOperation)({ summary: 'Public reception screen endpoint for 30s rotating QR' }),
    __param(0, (0, common_1.Param)('displayToken')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "receptionQr", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Get)('qr'),
    (0, auth_decorators_1.RequirePermissions)('attendance:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get 30-second rotating QR for authenticated staff' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "getQr", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Post)('qr-checkin'),
    (0, auth_decorators_1.RequirePermissions)('attendance:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Member scans rotating QR to check in' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, QrCheckInDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "qrCheckIn", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Post)('manual-checkin'),
    (0, auth_decorators_1.RequirePermissions)('attendance:write'),
    (0, swagger_1.ApiOperation)({ summary: 'Front desk manual check-in for a member' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ManualCheckInDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "manualCheckIn", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({ name: 'x-gym-id', required: true }),
    (0, common_1.Get)(),
    (0, auth_decorators_1.RequirePermissions)('attendance:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List check-ins for a date (defaults to today IST)' }),
    __param(0, (0, current_user_decorator_1.CurrentTenant)()),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "list", null);
exports.AttendanceController = AttendanceController = __decorate([
    (0, swagger_1.ApiTags)('Attendance & Rotating QR'),
    (0, common_1.Controller)('attendance'),
    __metadata("design:paramtypes", [attendance_service_1.AttendanceService])
], AttendanceController);
//# sourceMappingURL=attendance.controller.js.map