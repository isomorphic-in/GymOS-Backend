import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import {
  IS_PUBLIC_KEY,
  SKIP_TENANT_KEY,
  SUPER_ADMIN_ONLY_KEY,
} from '../decorators/auth.decorators';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const skipTenant = this.reflector.getAllAndOverride<boolean>(SKIP_TENANT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const superAdminOnly = this.reflector.getAllAndOverride<boolean>(SUPER_ADMIN_ONLY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) return false;

    if (superAdminOnly) {
      if (!user.isSuperAdmin) {
        throw new ForbiddenException('Super Admin access required');
      }
      return true;
    }

    if (skipTenant) return true;

    const gymId =
      (request.headers['x-gym-id'] as string) ||
      (request.query?.gymId as string);

    if (!gymId) {
      throw new BadRequestException('x-gym-id header is required for tenant operations');
    }

    // Never trust client-supplied gym_id without verifying GymUser membership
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
      throw new ForbiddenException('You do not have access to this gym workspace');
    }

    if (gymUser.gym.status === 'SUSPENDED') {
      throw new ForbiddenException('This gym workspace is currently suspended');
    }

    request.tenant = {
      gymId: gymUser.gymId,
      gymUserId: gymUser.id,
      roleCode: gymUser.role.code,
      permissions: gymUser.role.permissions.map((rp) => rp.permission.code),
    };

    return true;
  }
}
