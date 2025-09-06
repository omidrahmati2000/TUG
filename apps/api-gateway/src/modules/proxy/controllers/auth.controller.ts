import { Controller, Post, Body, Headers, HttpStatus, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { ProxyService } from '../proxy.service';
import { AuthService } from '../services/auth.service';
import { Public, CurrentUser } from '../decorators/auth.decorators';
import { UserContext } from '../interfaces/proxy.interface';
import { 
  LoginDto, 
  UserDto, 
  LoginResponseDto, 
  LogoutResponseDto, 
  ProfileResponseDto, 
  TokenValidationResponseDto 
} from '../dto/auth.dto';


@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly proxyService: ProxyService,
    private readonly authService: AuthService
  ) {}

  @Public()
  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticate user and get JWT token with user context'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Login successful',
    type: LoginResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error - invalid email or password format'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid credentials'
  })
  @ApiResponse({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'Authentication service unavailable'
  })
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    if (!loginDto.email || !loginDto.password) {
      throw new BadRequestException('Email and password are required');
    }

    const result = await this.authService.login(loginDto.email, loginDto.password);
    
    return {
      token: result.token,
      user: {
        userId: result.user.userId,
        organizationId: result.user.organizationId,
        email: result.user.email,
        roles: result.user.roles,
        permissions: result.user.permissions
      }
    };
  }

  @Post('logout')
  @ApiOperation({
    summary: 'User logout',
    description: 'Logout user and invalidate JWT token'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Logout successful',
    type: LogoutResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Token is required'
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  async logout(@Headers('authorization') authHeader: string): Promise<LogoutResponseDto> {
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new BadRequestException('Token required');
    }

    await this.proxyService.logout(token);
    
    return {
      message: 'Logout successful'
    };
  }

  @Post('profile')
  @ApiOperation({
    summary: 'Get user profile',
    description: 'Get current user profile information'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User profile information',
    type: ProfileResponseDto
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token'
  })
  async getProfile(@CurrentUser() user: UserContext): Promise<ProfileResponseDto> {
    return {
      userId: user.userId,
      organizationId: user.organizationId,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions,
      isActive: user.isActive,
      tokenExpiration: new Date(user.tokenExp * 1000).toISOString()
    };
  }

  @Public()
  @Post('validate')
  @ApiOperation({
    summary: 'Validate JWT token',
    description: 'Validate JWT token and return user context (for internal service use)'
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Bearer JWT token',
    required: true
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Token validation result',
    type: TokenValidationResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Token is required'
  })
  async validateToken(@Headers('authorization') authHeader: string): Promise<TokenValidationResponseDto> {
    // This endpoint is used by other microservices to validate tokens
    // It's public but requires a token in the header
    
    if (!authHeader) {
      return { valid: false, error: 'Token required' };
    }

    const token = authHeader.replace('Bearer ', '');
    
    try {
      // Validate token using the auth service
      // Access the auth service through the proxy service
      const authService = (this.proxyService as any).authService;
      const validationResult = await authService.validateToken(token);
      
      if (!validationResult.isValid) {
        return {
          valid: false,
          error: validationResult.error || 'Invalid token'
        };
      }

      return {
        valid: true,
        user: {
          id: validationResult.userContext!.userId,
          organizationId: validationResult.userContext!.organizationId,
          email: validationResult.userContext!.email,
          roles: validationResult.userContext!.roles,
          permissions: validationResult.userContext!.permissions,
          isActive: validationResult.userContext!.isActive,
          exp: validationResult.userContext!.tokenExp
        }
      };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid token'
      };
    }
  }
}