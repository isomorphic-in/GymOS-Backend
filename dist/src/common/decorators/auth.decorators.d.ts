export declare const IS_PUBLIC_KEY = "isPublic";
export declare const Public: () => import("@nestjs/common").CustomDecorator<string>;
export declare const PERMISSIONS_KEY = "permissions";
export declare const RequirePermissions: (...permissions: string[]) => import("@nestjs/common").CustomDecorator<string>;
export declare const SKIP_TENANT_KEY = "skipTenant";
export declare const SkipTenant: () => import("@nestjs/common").CustomDecorator<string>;
export declare const SUPER_ADMIN_ONLY_KEY = "superAdminOnly";
export declare const SuperAdminOnly: () => import("@nestjs/common").CustomDecorator<string>;
