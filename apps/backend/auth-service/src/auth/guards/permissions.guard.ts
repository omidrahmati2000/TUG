import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import { Role } from '../../entities/role.entity';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserStatus } from '../../users/users.interface';

@Injectable()
export class PermissionsGuard implements CanActivate {
  private readonly logger = new Logger(PermissionsGuard.name);

  constructor(
    private reflector: Reflector,
    private jwtService: JwtService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // If no permissions or roles required, allow access
    if (!requiredPermissions && !requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      this.logger.warn('No user found in request context');
      throw new ForbiddenException('Authentication required');
    }

    try {
      // Get full user details with roles and permissions
      const fullUser = await this.userRepository.findOne({
        where: { id: user.sub || user.userId },
        relations: ['roles', 'roles.permissions'],
      });

      if (!fullUser) {
        this.logger.warn(`User not found: ${user.sub || user.userId}`);
        throw new ForbiddenException('User not found');
      }

      // Check if user is active
      if (fullUser.status !== UserStatus.ACTIVE) {
        this.logger.warn(`Inactive user attempting access: ${fullUser.email}`);
        throw new ForbiddenException('Account is not active');
      }

      // Collect all permissions from user's roles
      const userPermissions = new Set<string>();
      const userRoles = new Set<string>();

      for (const role of fullUser.roles || []) {
        userRoles.add(role.name);
        
        // Add role permissions
        for (const permission of role.permissions || []) {
          userPermissions.add(permission.name);
        }
      }

      // Super admin has all permissions
      if (userRoles.has('SUPER_ADMIN')) {
        this.logger.debug(`Super admin access granted: ${fullUser.email}`);
        return true;
      }

      // Check role requirements
      if (requiredRoles && requiredRoles.length > 0) {
        const hasRequiredRole = requiredRoles.some(role => userRoles.has(role));
        if (!hasRequiredRole) {
          this.logger.warn(
            `Role access denied for ${fullUser.email}. Required: ${requiredRoles.join(', ')}, Has: ${Array.from(userRoles).join(', ')}`
          );
          throw new ForbiddenException('Insufficient role privileges');
        }
      }

      // Check permission requirements
      if (requiredPermissions && requiredPermissions.length > 0) {
        const hasAllPermissions = requiredPermissions.every(permission => 
          userPermissions.has(permission) || userPermissions.has('system:admin')
        );

        if (!hasAllPermissions) {
          const missingPermissions = requiredPermissions.filter(p => 
            !userPermissions.has(p) && !userPermissions.has('system:admin')
          );

          this.logger.warn(
            `Permission access denied for ${fullUser.email}. Missing: ${missingPermissions.join(', ')}`
          );
          throw new ForbiddenException('Insufficient permissions');
        }
      }

      // Log successful access
      this.logger.debug(
        `Access granted for ${fullUser.email}. Roles: ${Array.from(userRoles).join(', ')}, Permissions: ${Array.from(userPermissions).slice(0, 5).join(', ')}${userPermissions.size > 5 ? '...' : ''}`
      );

      // Attach enriched user info to request
      request.userContext = {
        userId: fullUser.id,
        email: fullUser.email,
        roles: Array.from(userRoles),
        permissions: Array.from(userPermissions),
        organizationId: fullUser.organizationId,
        isActive: fullUser.status === UserStatus.ACTIVE,
        petrolStationId: fullUser.petrolStationId,
      };

      return true;

    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error(`Permission check failed for user ${user.sub || user.userId}:`, error.message);
      throw new ForbiddenException('Permission validation failed');
    }
  }

  /**
   * Check if user has specific permission
   */
  static hasPermission(userPermissions: string[], requiredPermission: string): boolean {
    return userPermissions.includes(requiredPermission) || 
           userPermissions.includes('system:admin') ||
           userPermissions.includes('*');
  }

  /**
   * Check if user has any of the specified permissions
   */
  static hasAnyPermission(userPermissions: string[], requiredPermissions: string[]): boolean {
    return requiredPermissions.some(permission => 
      PermissionsGuard.hasPermission(userPermissions, permission)
    );
  }

  /**
   * Check if user has all specified permissions
   */
  static hasAllPermissions(userPermissions: string[], requiredPermissions: string[]): boolean {
    return requiredPermissions.every(permission => 
      PermissionsGuard.hasPermission(userPermissions, permission)
    );
  }

  /**
   * Check if user has specific role
   */
  static hasRole(userRoles: string[], requiredRole: string): boolean {
    return userRoles.includes(requiredRole) || userRoles.includes('SUPER_ADMIN');
  }

  /**
   * Check if user has any of the specified roles
   */
  static hasAnyRole(userRoles: string[], requiredRoles: string[]): boolean {
    return requiredRoles.some(role => PermissionsGuard.hasRole(userRoles, role));
  }

  /**
   * Get user's organization context
   */
  static getOrganizationContext(request: any): string | null {
    return request.userContext?.organizationId || null;
  }

  /**
   * Check if user belongs to organization
   */
  static belongsToOrganization(request: any, organizationId: string): boolean {
    const userOrgId = PermissionsGuard.getOrganizationContext(request);
    return userOrgId === organizationId || request.userContext?.roles?.includes('SUPER_ADMIN');
  }
}