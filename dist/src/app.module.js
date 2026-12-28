"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const prisma_module_1 = require("./prisma/prisma.module");
const redis_module_1 = require("./redis/redis.module");
const audit_module_1 = require("./modules/audit/audit.module");
const auth_module_1 = require("./modules/auth/auth.module");
const gym_module_1 = require("./modules/gym/gym.module");
const plans_module_1 = require("./modules/plans/plans.module");
const members_module_1 = require("./modules/members/members.module");
const payments_module_1 = require("./modules/payments/payments.module");
const attendance_module_1 = require("./modules/attendance/attendance.module");
const enquiries_module_1 = require("./modules/enquiries/enquiries.module");
const trials_module_1 = require("./modules/trials/trials.module");
const classes_module_1 = require("./modules/classes/classes.module");
const fitness_module_1 = require("./modules/fitness/fitness.module");
const whatsapp_module_1 = require("./modules/whatsapp/whatsapp.module");
const marketing_module_1 = require("./modules/marketing/marketing.module");
const reports_module_1 = require("./modules/reports/reports.module");
const super_admin_module_1 = require("./modules/super-admin/super-admin.module");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const tenant_guard_1 = require("./common/guards/tenant.guard");
const permissions_guard_1 = require("./common/guards/permissions.guard");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            throttler_1.ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
            prisma_module_1.PrismaModule,
            redis_module_1.RedisModule,
            audit_module_1.AuditModule,
            auth_module_1.AuthModule,
            gym_module_1.GymModule,
            plans_module_1.PlansModule,
            members_module_1.MembersModule,
            payments_module_1.PaymentsModule,
            attendance_module_1.AttendanceModule,
            enquiries_module_1.EnquiriesModule,
            trials_module_1.TrialsModule,
            classes_module_1.ClassesModule,
            fitness_module_1.FitnessModule,
            whatsapp_module_1.WhatsAppModule,
            marketing_module_1.MarketingModule,
            reports_module_1.ReportsModule,
            super_admin_module_1.SuperAdminModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard },
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: tenant_guard_1.TenantGuard },
            { provide: core_1.APP_GUARD, useClass: permissions_guard_1.PermissionsGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map