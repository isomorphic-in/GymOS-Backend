"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminOnly = exports.SUPER_ADMIN_ONLY_KEY = exports.SkipTenant = exports.SKIP_TENANT_KEY = exports.RequirePermissions = exports.PERMISSIONS_KEY = exports.Public = exports.IS_PUBLIC_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.IS_PUBLIC_KEY = 'isPublic';
const Public = () => (0, common_1.SetMetadata)(exports.IS_PUBLIC_KEY, true);
exports.Public = Public;
exports.PERMISSIONS_KEY = 'permissions';
const RequirePermissions = (...permissions) => (0, common_1.SetMetadata)(exports.PERMISSIONS_KEY, permissions);
exports.RequirePermissions = RequirePermissions;
exports.SKIP_TENANT_KEY = 'skipTenant';
const SkipTenant = () => (0, common_1.SetMetadata)(exports.SKIP_TENANT_KEY, true);
exports.SkipTenant = SkipTenant;
exports.SUPER_ADMIN_ONLY_KEY = 'superAdminOnly';
const SuperAdminOnly = () => (0, common_1.SetMetadata)(exports.SUPER_ADMIN_ONLY_KEY, true);
exports.SuperAdminOnly = SuperAdminOnly;
//# sourceMappingURL=auth.decorators.js.map