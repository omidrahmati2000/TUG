import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../services/auth.service';
import { Request } from 'express';

export const IS_PUBLIC_KEY = 'isPublic';
export const REQUIRED_PERMISSIONS_KEY = 'requiredPermissions';
export const REQUIRED_ROLES_KEY = 'requiredRoles';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if endpoint is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Authentication required');
    }

    const token = authHeader.replace('Bearer ', '');
    
    try {
      const validationResult = await this.authService.validateToken(token);

      if (!validationResult.isValid) {
        throw new UnauthorizedException(validationResult.error || 'Invalid token');
      }

      // Attach user context to request
      request['user'] = validationResult.userContext;

      // Check required permissions
      const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
        REQUIRED_PERMISSIONS_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (requiredPermissions && requiredPermissions.length > 0) {
        const hasPermission = requiredPermissions.some(permission =>
          this.authService.hasPermission(validationResult.userContext!, permission)
        );

        if (!hasPermission) {
          throw new UnauthorizedException('Insufficient permissions');
        }
      }

      // Check required roles
      const requiredRoles = this.reflector.getAllAndOverride<string[]>(
        REQUIRED_ROLES_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (requiredRoles && requiredRoles.length > 0) {
        const hasRole = requiredRoles.some(role =>
          this.authService.hasRole(validationResult.userContext!, role)
        );

        if (!hasRole) {
          throw new UnauthorizedException('Insufficient role permissions');
        }
      }

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Authentication failed');
    }
  }
}