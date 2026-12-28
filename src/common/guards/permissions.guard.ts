import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/auth.decorators';
import { TenantContext } from '../decorators/current-user.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest();
    const tenant = request.tenant as TenantContext | undefined;

    if (!tenant) {
      throw new ForbiddenException('Tenant context missing');
    }

    if (tenant.roleCode === 'GYM_OWNER') {
      return true;
    }

    const hasAll = required.every((perm) => tenant.permissions.includes(perm));
    if (!hasAll) {
      throw new ForbiddenException(
        `Missing required permissions: ${required.join(', ')}`,
      );
    }

    return true;
  }
}
