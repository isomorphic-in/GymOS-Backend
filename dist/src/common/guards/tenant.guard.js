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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const prisma_service_1 = require("../../prisma/prisma.service");
const auth_decorators_1 = require("../decorators/auth.decorators");
let TenantGuard = class TenantGuard {
    reflector;
    prisma;
    constructor(reflector, prisma) {
        this.reflector = reflector;
        this.prisma = prisma;
    }
    async canActivate(context) {
        const isPublic = this.reflector.getAllAndOverride(auth_decorators_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic)
            return true;
        const skipTenant = this.reflector.getAllAndOverride(auth_decorators_1.SKIP_TENANT_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        const superAdminOnly = this.reflector.getAllAndOverride(auth_decorators_1.SUPER_ADMIN_ONLY_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user)
            return false;
        if (superAdminOnly) {
            if (!user.isSuperAdmin) {
                throw new common_1.ForbiddenException('Super Admin access required');
            }
            return true;
        }
        if (skipTenant)
            return true;
        const gymId = request.headers['x-gym-id'] ||
            request.query?.gymId;
        if (!gymId) {
            throw new common_1.BadRequestException('x-gym-id header is required for tenant operations');
        }
        const gymUser = await this.prisma.gymUser.findUnique({
            where: {
                gymId_userId: {
                    gymId,
                    userId: user.userId,
                },
            },
            include: {
                gym: { select: { id: true, status: true, deletedAt: true } },
                role: {
                    include: {
                        permissions: {
                            include: { permission: true },
                        },
                    },
                },
            },
        });
        if (!gymUser || !gymUser.isActive || gymUser.gym.deletedAt) {
            throw new common_1.ForbiddenException('You do not have access to this gym workspace');
        }
        if (gymUser.gym.status === 'SUSPENDED') {
            throw new common_1.ForbiddenException('This gym workspace is currently suspended');
        }
        request.tenant = {
            gymId: gymUser.gymId,
            gymUserId: gymUser.id,
            roleCode: gymUser.role.code,
            permissions: gymUser.role.permissions.map((rp) => rp.permission.code),
        };
        return true;
    }
};
exports.TenantGuard = TenantGuard;
exports.TenantGuard = TenantGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        prisma_service_1.PrismaService])
], TenantGuard);
//# sourceMappingURL=tenant.guard.js.map