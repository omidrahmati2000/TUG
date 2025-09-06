import {
  Controller,
  Get,
  Param,
  Query,
  HttpStatus,
  HttpException,
  Logger,
  Headers
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationService } from '../services/organization.service';

@ApiTags('Organizations')
@Controller('v1/organizations')
@ApiBearerAuth('access-token')
export class OrganizationsController {
  private readonly logger = new Logger(OrganizationsController.name);

  constructor(
    private readonly organizationService: OrganizationService,
  ) {
    this.logger.log('Organizations controller initialized with service layer');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get organization information by ID' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization information retrieved successfully',
  })
  async getOrganizationInfo(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ) {
    this.logger.log(`Getting organization info for ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.organizationService.getOrganization(id, token);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Get organization balance' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization balance retrieved successfully',
  })
  async getOrganizationBalance(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ) {
    this.logger.log(`Getting organization balance for ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.organizationService.getOrganizationBalance(id, token);
  }

  @Get(':id/validate')
  @ApiOperation({ summary: 'Validate organization status' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization validation result',
  })
  async validateOrganization(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ) {
    this.logger.log(`Validating organization ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.organizationService.validateOrganization(id, token);
  }

  @Get(':id/balance/history')
  @ApiOperation({ summary: 'Get organization balance history' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of records to return' })
  @ApiQuery({ name: 'offset', required: false, description: 'Number of records to skip' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization balance history retrieved successfully',
  })
  async getBalanceHistory(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Headers('authorization') authHeader?: string
  ) {
    this.logger.log(`Getting balance history for organization ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.organizationService.getBalanceHistory(
      id,
      token,
      startDate,
      endDate,
      limit || 50,
      offset || 0
    );
  }
}