import { Controller, Post, Body, HttpException, HttpStatus, Get, Headers, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserStatus } from '../users/users.interface';
import { LoginRequest, ValidateTokenRequest } from './dto/auth.dto';

@Controller('auth')
export class AuthHttpController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginRequest) {
    console.log('HTTP Controller login called with:', loginDto);
    try {
      const result = await this.authService.login(loginDto);
      return {
        token: result.accessToken,
        user: {
          id: result.user.id,
          organizationId: result.user.organizationId,
          roles: [result.user.role],
          permissions: result.user.permissions || [],
          email: result.user.email,
          isActive: result.user.status === UserStatus.ACTIVE,
          exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
        }
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Invalid credentials',
        HttpStatus.UNAUTHORIZED
      );
    }
  }

  @Post('validate')
  async validate(@Body() validateDto: { token: string }) {
    try {
      if (!validateDto.token) {
        throw new HttpException('No token provided', HttpStatus.UNAUTHORIZED);
      }
      
      const payload = await this.authService.validateToken(validateDto.token);
      
      return {
        valid: true,
        user: {
          id: payload.sub,
          organizationId: payload.organizationId,
          roles: payload.role ? [payload.role] : [],
          permissions: payload.permissions || [],
          email: payload.email,
          isActive: true,
          exp: payload.exp
        }
      };
    } catch (error) {
      throw new HttpException(
        'Invalid token',
        HttpStatus.UNAUTHORIZED
      );
    }
  }

  @Post('logout')
  async logout(@Body() logoutDto: { userId: string }) {
    try {
      if (!logoutDto.userId) {
        throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
      }
      
      await this.authService.logout(logoutDto.userId);
      return { success: true };
    } catch (error) {
      throw new HttpException(
        'Logout failed',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'auth-service' };
  }
}