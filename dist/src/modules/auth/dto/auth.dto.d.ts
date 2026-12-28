export declare class LoginDto {
    identifier: string;
    password: string;
    deviceInfo?: string;
}
export declare class RegisterOwnerDto {
    gymName: string;
    ownerName: string;
    phone: string;
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
    deviceInfo?: string;
}
export declare class RequestOtpDto {
    phone: string;
}
export declare class VerifyOtpDto {
    phone: string;
    otp: string;
    deviceInfo?: string;
}
export declare class ForgotPasswordDto {
    identifier: string;
}
export declare class ResetPasswordDto {
    identifier: string;
    otp: string;
    newPassword: string;
}
export declare class RegisterDeviceTokenDto {
    token: string;
    platform?: string;
}
export declare class SubmitGymEnquiryDto {
    gymName: string;
    ownerName: string;
    phone: string;
    email: string;
    city?: string;
    notes?: string;
}
