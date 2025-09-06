import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/users.interface';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
export const RequireRoles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);