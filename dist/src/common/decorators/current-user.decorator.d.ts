export interface AuthUser {
    userId: string;
    email?: string | null;
    phone?: string | null;
    name: string;
    isSuperAdmin: boolean;
}
export interface TenantContext {
    gymId: string;
    gymUserId: string;
    roleCode: string;
    permissions: string[];
}
export declare const CurrentUser: (...dataOrPipes: (keyof AuthUser | import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | undefined)[]) => ParameterDecorator;
export declare const CurrentTenant: (...dataOrPipes: (keyof TenantContext | import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | undefined)[]) => ParameterDecorator;
