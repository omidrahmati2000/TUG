import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'User email address',
    example: 'employee@company.com'
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'SecurePassword123',
    minLength: 6
  })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;
}

export class UserDto {
  @ApiProperty({
    description: 'User unique identifier',
    example: 'user_123456789'
  })
  userId: string;

  @ApiProperty({
    description: 'Organization unique identifier',
    example: 'org_987654321'
  })
  organizationId: string;

  @ApiProperty({
    description: 'User email address',
    example: 'employee@company.com'
  })
  email: string;

  @ApiProperty({
    description: 'User roles',
    example: ['employee', 'fuel_manager'],
    type: [String]
  })
  roles: string[];

  @ApiProperty({
    description: 'User permissions',
    example: ['cards:read', 'transactions:read', 'organization:view'],
    type: [String]
  })
  permissions: string[];
}

export class LoginResponseDto {
  @ApiProperty({
    description: 'JWT authentication token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  })
  token: string;

  @ApiProperty({
    description: 'User information and context',
    type: UserDto
  })
  user: UserDto;
}

export class LogoutResponseDto {
  @ApiProperty({
    description: 'Success message',
    example: 'Logout successful'
  })
  message: string;
}

export class ProfileResponseDto {
  @ApiProperty({
    description: 'User unique identifier',
    example: 'user_123456789'
  })
  userId: string;

  @ApiProperty({
    description: 'Organization unique identifier',
    example: 'org_987654321'
  })
  organizationId: string;

  @ApiProperty({
    description: 'User email address',
    example: 'employee@company.com'
  })
  email: string;

  @ApiProperty({
    description: 'User roles',
    example: ['employee', 'fuel_manager'],
    type: [String]
  })
  roles: string[];

  @ApiProperty({
    description: 'User permissions',
    example: ['cards:read', 'transactions:read', 'organization:view'],
    type: [String]
  })
  permissions: string[];

  @ApiProperty({
    description: 'User account status',
    example: true
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Token expiration time',
    example: '2024-12-31T23:59:59.000Z'
  })
  tokenExpiration: string;
}

export class TokenValidationResponseDto {
  @ApiProperty({
    description: 'Whether the token is valid',
    example: true
  })
  valid: boolean;

  @ApiProperty({
    description: 'User context if token is valid',
    type: UserDto,
    required: false
  })
  user?: {
    id: string;
    organizationId: string;
    email: string;
    roles: string[];
    permissions: string[];
    isActive: boolean;
    exp: number;
  };

  @ApiProperty({
    description: 'Error message if token is invalid',
    example: 'Invalid token',
    required: false
  })
  error?: string;
}