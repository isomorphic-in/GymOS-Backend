import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { LoginDto, RegisterOwnerDto, RefreshTokenDto, RequestOtpDto, VerifyOtpDto, ForgotPasswordDto, ResetPasswordDto, SubmitGymEnquiryDto } from './dto/auth.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    private config;
    private redis;
    private audit;
    private readonly logger;
    constructor(prisma: PrismaService, jwtService: JwtService, config: ConfigService, redis: RedisService, audit: AuditService);
    private hashToken;
    private slugify;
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
    refreshTokens(dto: RefreshTokenDto): Promise<{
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
    logout(userId: string, refreshToken?: string): Promise<{
        loggedOut: boolean;
    }>;
    getMe(userId: string): Promise<{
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
    registerDeviceToken(userId: string, token: string, platform?: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        token: string;
        platform: string;
    }>;
    submitGymEnquiry(dto: SubmitGymEnquiryDto): Promise<{
        submitted: boolean;
        enquiryId: string;
        message: string;
    }>;
    private buildAuthResponse;
}
