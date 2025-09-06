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
import { TransactionsService } from './transactions.service';
import { TransactionStatus } from '../modules/transaction/enums/transaction-status.enum';

@ApiTags('Transactions')
@Controller('transactions')
export class TransactionsController {
  private readonly logger = new Logger(TransactionsController.name);

  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new transaction from webhook data' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        cardNumber: { type: 'string', description: 'Card number' },
        cardId: { type: 'string', description: 'Card ID' },
        organizationId: { type: 'string', description: 'Organization ID' },
        stationId: { type: 'string', description: 'Station ID' },
        amount: { type: 'number', description: 'Transaction amount' },
        currency: { type: 'string', description: 'Currency code' },
        fuelType: { type: 'string', description: 'Fuel type' },
        fuelQuantity: { type: 'number', description: 'Fuel quantity in liters' },
        fuelUnitPrice: { type: 'number', description: 'Fuel unit price' },
        transactionDate: { type: 'string', description: 'Transaction date (ISO string)' },
        idempotencyKey: { type: 'string', description: 'Idempotency key' },
        webhookPayload: { type: 'object', description: 'Original webhook payload' },
      },
      required: ['cardNumber', 'cardId', 'organizationId', 'stationId', 'amount', 'idempotencyKey'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Transaction created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid transaction data',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Transaction already exists or duplicate reference',
  })
  async createTransaction(
    @Body() transactionData: {
      cardNumber: string;
      cardId: string;
      organizationId: string;
      stationId: string;
      amount: number;
      currency?: string;
      fuelType?: string;
      fuelQuantity?: number;
      fuelUnitPrice?: number;
      transactionDate?: string;
      idempotencyKey: string;
      webhookPayload?: Record<string, any>;
    }
  ) {
    this.logger.log(`Creating transaction: ${transactionData.cardNumber} - Amount: ${transactionData.amount}`);
    
    const data = {
      ...transactionData,
      transactionDate: transactionData.transactionDate ? new Date(transactionData.transactionDate) : undefined,
    };
    
    return this.transactionsService.createTransaction(data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by ID' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Transaction not found',
  })
  async getTransactionById(@Param('id') id: string) {
    return this.transactionsService.findById(id);
  }

  @Get('ref/:transactionRef')
  @ApiOperation({ summary: 'Get transaction by reference' })
  @ApiParam({ name: 'transactionRef', description: 'Transaction reference' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Transaction not found',
  })
  async getTransactionByReference(@Param('transactionRef') transactionRef: string) {
    return this.transactionsService.findByReference(transactionRef);
  }

  @Get('card/:cardId')
  @ApiOperation({ summary: 'Get transactions for a card' })
  @ApiParam({ name: 'cardId', description: 'Card ID' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 20, max: 100)' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by transaction status' })
  @ApiQuery({ name: 'fromDate', required: false, description: 'From date (ISO string)' })
  @ApiQuery({ name: 'toDate', required: false, description: 'To date (ISO string)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transactions retrieved successfully',
  })
  async getTransactionsByCard(
    @Param('cardId') cardId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: TransactionStatus,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;

    const fromDateObj = fromDate ? new Date(fromDate) : undefined;
    const toDateObj = toDate ? new Date(toDate) : undefined;

    return this.transactionsService.findByCard(
      cardId, 
      pageNumber, 
      limitNumber, 
      status, 
      fromDateObj, 
      toDateObj
    );
  }

  @Get('organization/:organizationId')
  @ApiOperation({ summary: 'Get transactions for an organization' })
  @ApiParam({ name: 'organizationId', description: 'Organization ID' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 20, max: 100)' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by transaction status' })
  @ApiQuery({ name: 'fromDate', required: false, description: 'From date (ISO string)' })
  @ApiQuery({ name: 'toDate', required: false, description: 'To date (ISO string)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transactions retrieved successfully',
  })
  async getTransactionsByOrganization(
    @Param('organizationId') organizationId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: TransactionStatus,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;

    const fromDateObj = fromDate ? new Date(fromDate) : undefined;
    const toDateObj = toDate ? new Date(toDate) : undefined;

    return this.transactionsService.findByOrganization(
      organizationId, 
      pageNumber, 
      limitNumber, 
      status, 
      fromDateObj, 
      toDateObj
    );
  }

  @Get('station/:stationId')
  @ApiOperation({ summary: 'Get transactions for a station' })
  @ApiParam({ name: 'stationId', description: 'Station ID' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 20, max: 100)' })
  @ApiQuery({ name: 'fromDate', required: false, description: 'From date (ISO string)' })
  @ApiQuery({ name: 'toDate', required: false, description: 'To date (ISO string)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transactions retrieved successfully',
  })
  async getTransactionsByStation(
    @Param('stationId') stationId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;

    const fromDateObj = fromDate ? new Date(fromDate) : undefined;
    const toDateObj = toDate ? new Date(toDate) : undefined;

    return this.transactionsService.findByStation(
      stationId, 
      pageNumber, 
      limitNumber, 
      fromDateObj, 
      toDateObj
    );
  }

  @Post(':id/process')
  @ApiOperation({ summary: 'Process a pending transaction' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        cardNumber: { type: 'string', description: 'Card number for validation' },
        amount: { type: 'number', description: 'Amount for validation' },
        idempotencyKey: { type: 'string', description: 'Idempotency key' },
      },
      required: ['cardNumber', 'amount'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction processed successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid transaction state or parameters',
  })
  async processTransaction(
    @Param('id') id: string,
    @Body() processData: {
      cardNumber: string;
      amount: number;
      idempotencyKey?: string;
    }
  ) {
    if (!processData.cardNumber || !processData.amount || processData.amount <= 0) {
      throw new BadRequestException('Valid card number and amount are required');
    }

    this.logger.log(`Processing transaction: ${id}`);
    return this.transactionsService.processTransaction(
      id,
      processData.cardNumber,
      processData.amount,
      processData.idempotencyKey
    );
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a pending transaction' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Cancellation reason' },
      },
      required: ['reason'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction cancelled successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid transaction state or missing reason',
  })
  async cancelTransaction(
    @Param('id') id: string,
    @Body() cancelData: { reason: string }
  ) {
    if (!cancelData.reason?.trim()) {
      throw new BadRequestException('Cancellation reason is required');
    }

    this.logger.log(`Cancelling transaction: ${id} - Reason: ${cancelData.reason}`);
    return this.transactionsService.cancelTransaction(id, cancelData.reason);
  }

  @Get('organization/:organizationId/stats')
  @ApiOperation({ summary: 'Get transaction statistics for an organization' })
  @ApiParam({ name: 'organizationId', description: 'Organization ID' })
  @ApiQuery({ name: 'fromDate', required: false, description: 'From date (ISO string)' })
  @ApiQuery({ name: 'toDate', required: false, description: 'To date (ISO string)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction statistics retrieved successfully',
  })
  async getOrganizationTransactionStats(
    @Param('organizationId') organizationId: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
  ) {
    const fromDateObj = fromDate ? new Date(fromDate) : undefined;
    const toDateObj = toDate ? new Date(toDate) : undefined;

    return this.transactionsService.getOrganizationStats(
      organizationId,
      fromDateObj,
      toDateObj
    );
  }

  @Get('system/pending')
  @ApiOperation({ summary: 'Get pending transactions (system operation)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Maximum transactions to return (default: 100, max: 1000)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pending transactions retrieved successfully',
  })
  async getPendingTransactions(@Query('limit') limit?: string) {
    const limitNumber = limit ? parseInt(limit, 10) : 100;
    
    this.logger.log(`Retrieving pending transactions (limit: ${limitNumber})`);
    return this.transactionsService.getPendingTransactions(limitNumber);
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Handle transaction webhook from petrol stations' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        stationApiKey: { type: 'string', description: 'Station API key' },
        cardNumber: { type: 'string', description: 'Card number' },
        amount: { type: 'number', description: 'Transaction amount' },
        fuelType: { type: 'string', description: 'Fuel type' },
        fuelQuantity: { type: 'number', description: 'Fuel quantity in liters' },
        fuelUnitPrice: { type: 'number', description: 'Fuel unit price' },
        timestamp: { type: 'string', description: 'Transaction timestamp' },
        reference: { type: 'string', description: 'Station transaction reference' },
      },
      required: ['stationApiKey', 'cardNumber', 'amount'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook processed successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid webhook data',
  })
  async handleWebhook(
    @Body() webhookData: {
      stationApiKey: string;
      cardNumber: string;
      amount: number;
      fuelType?: string;
      fuelQuantity?: number;
      fuelUnitPrice?: number;
      timestamp?: string;
      reference?: string;
      [key: string]: any;
    }
  ) {
    if (!webhookData.stationApiKey || !webhookData.cardNumber || !webhookData.amount) {
      throw new BadRequestException('Station API key, card number, and amount are required');
    }

    if (webhookData.amount <= 0) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    this.logger.log(`Processing webhook: ${webhookData.cardNumber} - Amount: ${webhookData.amount}`);
    return this.transactionsService.handleWebhook(webhookData);
  }

  @Get()
  @ApiOperation({ summary: 'Search transactions with filters' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 20, max: 100)' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by transaction status' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Filter by organization ID' })
  @ApiQuery({ name: 'cardId', required: false, description: 'Filter by card ID' })
  @ApiQuery({ name: 'stationId', required: false, description: 'Filter by station ID' })
  @ApiQuery({ name: 'fromDate', required: false, description: 'From date (ISO string)' })
  @ApiQuery({ name: 'toDate', required: false, description: 'To date (ISO string)' })
  @ApiQuery({ name: 'minAmount', required: false, description: 'Minimum transaction amount' })
  @ApiQuery({ name: 'maxAmount', required: false, description: 'Maximum transaction amount' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transactions retrieved successfully',
  })
  async searchTransactions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: TransactionStatus,
    @Query('organizationId') organizationId?: string,
    @Query('cardId') cardId?: string,
    @Query('stationId') stationId?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Query('minAmount') minAmount?: string,
    @Query('maxAmount') maxAmount?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;

    // Route to appropriate service method based on filters
    if (organizationId) {
      const fromDateObj = fromDate ? new Date(fromDate) : undefined;
      const toDateObj = toDate ? new Date(toDate) : undefined;
      
      return this.transactionsService.findByOrganization(
        organizationId,
        pageNumber,
        limitNumber,
        status,
        fromDateObj,
        toDateObj
      );
    } else if (cardId) {
      const fromDateObj = fromDate ? new Date(fromDate) : undefined;
      const toDateObj = toDate ? new Date(toDate) : undefined;
      
      return this.transactionsService.findByCard(
        cardId,
        pageNumber,
        limitNumber,
        status,
        fromDateObj,
        toDateObj
      );
    } else if (stationId) {
      const fromDateObj = fromDate ? new Date(fromDate) : undefined;
      const toDateObj = toDate ? new Date(toDate) : undefined;
      
      return this.transactionsService.findByStation(
        stationId,
        pageNumber,
        limitNumber,
        fromDateObj,
        toDateObj
      );
    } else {
      // General search - would need to implement a general search method
      throw new BadRequestException('At least one filter (organizationId, cardId, or stationId) is required');
    }
  }
}