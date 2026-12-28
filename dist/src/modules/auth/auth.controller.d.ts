import { AuthService } from './auth.service';
import { ForgotPasswordDto, LoginDto, RefreshTokenDto, RegisterDeviceTokenDto, RegisterOwnerDto, RequestOtpDto, ResetPasswordDto, SubmitGymEnquiryDto, VerifyOtpDto } from './dto/auth.dto';
import { AuthUser } from '../../common/decorators/current-user.decorator';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    submitGymEnquiry(dto: SubmitGymEnquiryDto): Promise<{
        submitted: boolean;
        enquiryId: string;
        message: string;
    }>;
    registerOwner(dto: RegisterOwnerDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            phone: string | null;
            avatarUrl: string | null;
            isSuperAdmin: boolean;
            gyms: {
                gymId: string;
                gymName: string;
                slug: string;
                logoUrl: string | null;
                gymStatus: import(".prisma/client").$Enums.GymStatus;
                onboardingStep: number;
                onboardingDone: boolean;
                qrDisplayToken: string;
                gymUserId: string;
                roleCode: import(".prisma/client").$Enums.RoleCode;
                roleName: string;
                permissions: string[];
                memberId: string | null;
            }[];
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            phone: string | null;
            avatarUrl: string | null;
            isSuperAdmin: boolean;
            gyms: {
                gymId: string;
                gymName: string;
                slug: string;
                logoUrl: string | null;
                gymStatus: import(".prisma/client").$Enums.GymStatus;
                onboardingStep: number;
                onboardingDone: boolean;
                qrDisplayToken: string;
                gymUserId: string;
                roleCode: import(".prisma/client").$Enums.RoleCode;
                roleName: string;
                permissions: string[];
                memberId: string | null;
            }[];
        };
    }>;
    requestOtp(dto: RequestOtpDto): Promise<{
        sent: boolean;
        message: string;
    }>;
    verifyOtp(dto: VerifyOtpDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            phone: string | null;
            avatarUrl: string | null;
            isSuperAdmin: boolean;
            gyms: {
                gymId: string;
                gymName: string;
                slug: string;
                logoUrl: string | null;
                gymStatus: import(".prisma/client").$Enums.GymStatus;
                onboardingStep: number;
                onboardingDone: boolean;
                qrDisplayToken: string;
                gymUserId: string;
                roleCode: import(".prisma/client").$Enums.RoleCode;
                roleName: string;
                permissions: string[];
                memberId: string | null;
            }[];
        };
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        sent: boolean;
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        reset: boolean;
    }>;
    refresh(dto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            name: string;
            email: string | null;
            phone: string | null;
            avatarUrl: string | null;
            isSuperAdmin: boolean;
            gyms: {
                gymId: string;
                gymName: string;
                slug: string;
                logoUrl: string | null;
                gymStatus: import(".prisma/client").$Enums.GymStatus;
                onboardingStep: number;
                onboardingDone: boolean;
                qrDisplayToken: string;
                gymUserId: string;
                roleCode: import(".prisma/client").$Enums.RoleCode;
                roleName: string;
                permissions: string[];
                memberId: string | null;
            }[];
        };
    }>;
    logout(user: AuthUser, body: {
        refreshToken?: string;
    }): Promise<{
        loggedOut: boolean;
    }>;
    me(user: AuthUser): Promise<{
        id: string;
        name: string;
        email: string | null;
        phone: string | null;
        avatarUrl: string | null;
        isSuperAdmin: boolean;
        gyms: {
            gymId: string;
            gymName: string;
            slug: string;
            logoUrl: string | null;
            gymStatus: import(".prisma/client").$Enums.GymStatus;
            onboardingStep: number;
            onboardingDone: boolean;
            qrDisplayToken: string;
            gymUserId: string;
            roleCode: import(".prisma/client").$Enums.RoleCode;
            roleName: string;
            permissions: string[];
            memberId: string | null;
        }[];
    }>;
    registerDeviceToken(user: AuthUser, dto: RegisterDeviceTokenDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        token: string;
        platform: string;
    }>;
}
