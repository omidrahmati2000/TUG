import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
  Patch,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { OrganizationStatus } from '../entities/organization.entity';

@ApiTags('Organizations')
@Controller('organizations')
export class OrganizationsController {
  private readonly logger = new Logger(OrganizationsController.name);

  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new organization' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Organization name' },
        email: { type: 'string', description: 'Organization email' },
        phone: { type: 'string', description: 'Phone number' },
        address: { type: 'string', description: 'Organization address' },
        initialBalance: { type: 'number', description: 'Initial balance amount' },
      },
      required: ['name', 'email'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Organization created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid organization data or organization already exists',
  })
  async createOrganization(
    @Body() organizationData: {
      name: string;
      email: string;
      phone?: string;
      address?: string;
      initialBalance?: number;
    }
  ) {
    this.logger.log(`Creating organization: ${organizationData.name}`);
    return this.organizationsService.createOrganization(organizationData);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get organization by ID' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  async getOrganizationById(@Param('id') id: string) {
    return this.organizationsService.findById(id);
  }

  @Get('email/:email')
  @ApiOperation({ summary: 'Get organization by email' })
  @ApiParam({ name: 'email', description: 'Organization email' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  async getOrganizationByEmail(@Param('email') email: string) {
    return this.organizationsService.findByEmail(email);
  }

  @Get()
  @ApiOperation({ summary: 'Get all organizations with pagination' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 20, max: 100)' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by organization status' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Filter by active status' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organizations retrieved successfully',
  })
  async getAllOrganizations(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: OrganizationStatus,
    @Query('isActive') isActive?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;
    const isActiveBool = isActive ? isActive === 'true' : undefined;

    return this.organizationsService.findAll(pageNumber, limitNumber, status, isActiveBool);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update organization information' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Organization name' },
        email: { type: 'string', description: 'Organization email' },
        phone: { type: 'string', description: 'Phone number' },
        address: { type: 'string', description: 'Organization address' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  async updateOrganization(
    @Param('id') id: string,
    @Body() updateData: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
    }
  ) {
    this.logger.log(`Updating organization: ${id}`);
    return this.organizationsService.updateOrganization(id, updateData);
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Activate organization' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization activated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  async activateOrganization(@Param('id') id: string) {
    this.logger.log(`Activating organization: ${id}`);
    return this.organizationsService.activateOrganization(id);
  }

  @Patch(':id/suspend')
  @ApiOperation({ summary: 'Suspend organization' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Suspension reason' },
      },
      required: ['reason'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization suspended successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  async suspendOrganization(
    @Param('id') id: string,
    @Body() suspendData: { reason: string }
  ) {
    if (!suspendData.reason?.trim()) {
      throw new BadRequestException('Suspension reason is required');
    }

    this.logger.log(`Suspending organization: ${id} - Reason: ${suspendData.reason}`);
    return this.organizationsService.suspendOrganization(id, suspendData.reason);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Check organization balance' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiQuery({ name: 'amount', required: false, description: 'Amount to check for reservation' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Balance information retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  async checkBalance(
    @Param('id') id: string,
    @Query('amount') amount?: string
  ) {
    const checkAmount = amount ? parseFloat(amount) : 0;
    
    if (amount && (isNaN(checkAmount) || checkAmount <= 0)) {
      throw new BadRequestException('Invalid amount');
    }

    return this.organizationsService.checkBalance(id, checkAmount);
  }

  @Post(':id/balance/reserve')
  @ApiOperation({ summary: 'Reserve balance for transaction' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        amount: { type: 'number', description: 'Amount to reserve' },
        transactionId: { type: 'string', description: 'Transaction ID' },
        reason: { type: 'string', description: 'Reservation reason' },
      },
      required: ['amount', 'transactionId'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Balance reserved successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Insufficient balance or invalid parameters',
  })
  async reserveBalance(
    @Param('id') id: string,
    @Body() reserveData: {
      amount: number;
      transactionId: string;
      reason?: string;
    }
  ) {
    if (!reserveData.amount || reserveData.amount <= 0) {
      throw new BadRequestException('Valid amount is required');
    }

    if (!reserveData.transactionId?.trim()) {
      throw new BadRequestException('Transaction ID is required');
    }

    this.logger.log(`Reserving balance: ${id} - Amount: ${reserveData.amount}`);
    return this.organizationsService.reserveBalance(
      id,
      reserveData.amount,
      reserveData.transactionId,
      reserveData.reason
    );
  }

  @Post(':id/balance/confirm')
  @ApiOperation({ summary: 'Confirm balance reservation' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reservationId: { type: 'string', description: 'Reservation ID' },
        amount: { type: 'number', description: 'Amount to confirm' },
        transactionId: { type: 'string', description: 'Transaction ID' },
      },
      required: ['reservationId', 'amount', 'transactionId'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Balance confirmed successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid reservation or insufficient reserved balance',
  })
  async confirmBalance(
    @Param('id') id: string,
    @Body() confirmData: {
      reservationId: string;
      amount: number;
      transactionId: string;
    }
  ) {
    if (!confirmData.amount || confirmData.amount <= 0) {
      throw new BadRequestException('Valid amount is required');
    }

    if (!confirmData.reservationId?.trim()) {
      throw new BadRequestException('Reservation ID is required');
    }

    if (!confirmData.transactionId?.trim()) {
      throw new BadRequestException('Transaction ID is required');
    }

    this.logger.log(`Confirming balance: ${id} - Amount: ${confirmData.amount}`);
    return this.organizationsService.confirmBalance(
      id,
      confirmData.reservationId,
      confirmData.amount,
      confirmData.transactionId
    );
  }

  @Post(':id/balance/release')
  @ApiOperation({ summary: 'Release balance reservation' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reservationId: { type: 'string', description: 'Reservation ID' },
        reason: { type: 'string', description: 'Release reason' },
      },
      required: ['reservationId'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Balance reservation released successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid reservation ID',
  })
  async releaseBalance(
    @Param('id') id: string,
    @Body() releaseData: {
      reservationId: string;
      reason?: string;
    }
  ) {
    if (!releaseData.reservationId?.trim()) {
      throw new BadRequestException('Reservation ID is required');
    }

    this.logger.log(`Releasing balance: ${id} - Reservation: ${releaseData.reservationId}`);
    return this.organizationsService.releaseBalance(
      id,
      releaseData.reservationId,
      releaseData.reason
    );
  }

  @Post(':id/balance/add')
  @ApiOperation({ summary: 'Add balance to organization (credit operation)' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        amount: { type: 'number', description: 'Amount to add' },
        reason: { type: 'string', description: 'Credit reason' },
        transactionId: { type: 'string', description: 'Transaction ID' },
      },
      required: ['amount', 'reason'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Balance added successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid amount or reason',
  })
  async addBalance(
    @Param('id') id: string,
    @Body() addBalanceData: {
      amount: number;
      reason: string;
      transactionId?: string;
    }
  ) {
    if (!addBalanceData.amount || addBalanceData.amount <= 0) {
      throw new BadRequestException('Valid amount is required');
    }

    if (!addBalanceData.reason?.trim()) {
      throw new BadRequestException('Reason is required');
    }

    this.logger.log(`Adding balance: ${id} - Amount: ${addBalanceData.amount}`);
    return this.organizationsService.addBalance(
      id,
      addBalanceData.amount,
      addBalanceData.reason,
      addBalanceData.transactionId
    );
  }

  @Get(':id/balance/history')
  @ApiOperation({ summary: 'Get organization balance history' })
  @ApiParam({ name: 'id', description: 'Organization ID' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 50, max: 100)' })
  @ApiQuery({ name: 'fromDate', required: false, description: 'From date (ISO string)' })
  @ApiQuery({ name: 'toDate', required: false, description: 'To date (ISO string)' })
  @ApiQuery({ name: 'operationType', required: false, description: 'Filter by operation type' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Balance history retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Organization not found',
  })
  async getBalanceHistory(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Query('operationType') operationType?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 50;

    const options: any = {
      page: pageNumber,
      limit: limitNumber,
    };

    if (fromDate) {
      options.fromDate = new Date(fromDate);
    }

    if (toDate) {
      options.toDate = new Date(toDate);
    }

    if (operationType) {
      options.operationType = operationType;
    }

    return this.organizationsService.getBalanceHistory(id, options);
  }
}