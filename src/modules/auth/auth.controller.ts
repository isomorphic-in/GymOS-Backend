import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import {
  ForgotPasswordDto,
  LoginDto,
  RefreshTokenDto,
  RegisterDeviceTokenDto,
  RegisterOwnerDto,
  RequestOtpDto,
  ResetPasswordDto,
  SubmitGymEnquiryDto,
  VerifyOtpDto,
} from './dto/auth.dto';
import { Public, SkipTenant } from '../../common/decorators/auth.decorators';
import { AuthUser, CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('gym-enquiry')
  @ApiOperation({ summary: 'Submit gym onboarding enquiry to Super Admin console' })
  submitGymEnquiry(@Body() dto: SubmitGymEnquiryDto) {
    return this.authService.submitGymEnquiry(dto);
  }

  @Public()
  @Post('register-owner')
  @ApiOperation({ summary: 'Step 1 Onboarding: Register gym owner and create gym workspace' })
  registerOwner(@Body() dto: RegisterOwnerDto) {
    return this.authService.registerOwner(dto);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with email or phone + password' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Post('otp/request')
  @ApiOperation({ summary: 'Request OTP for phone login' })
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto);
  }

  @Public()
  @Post('otp/verify')
  @ApiOperation({ summary: 'Verify OTP and login' })
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }

  @Public()
  @Post('forgot-password')
  @ApiOperation({ summary: 'Request password reset code' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({ summary: 'Reset password using OTP code' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Rotate refresh token and issue new access token' })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto);
  }

  @ApiBearerAuth()
  @SkipTenant()
  @Post('logout')
  @ApiOperation({ summary: 'Logout and revoke refresh token' })
  logout(@CurrentUser() user: AuthUser, @Body() body: { refreshToken?: string }) {
    return this.authService.logout(user.userId, body?.refreshToken);
  }

  @ApiBearerAuth()
  @SkipTenant()
  @Get('me')
  @ApiOperation({ summary: 'Get authenticated user profile, gyms, roles, and permissions' })
  me(@CurrentUser() user: AuthUser) {
    return this.authService.getMe(user.userId);
  }

  @ApiBearerAuth()
  @SkipTenant()
  @Post('device-token')
  @ApiOperation({ summary: 'Register FCM device token for push notifications' })
  registerDeviceToken(
    @CurrentUser() user: AuthUser,
    @Body() dto: RegisterDeviceTokenDto,
  ) {
    return this.authService.registerDeviceToken(user.userId, dto.token, dto.platform);
  }
}
