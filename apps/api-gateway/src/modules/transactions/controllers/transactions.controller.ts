import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  HttpStatus,
  HttpException,
  Logger,
  Headers
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { TransactionService } from '../services/transaction.service';
import { TransactionMapper } from '../mappers/transaction.mapper';
import {
  ValidateTransactionDto,
  ProcessTransactionDto,
  TransactionHistoryQueryDto
} from '../dto/transaction.dto';
import {
  TransactionValidationResponseDto,
  TransactionProcessResponseDto,
  TransactionResponseDto,
  TransactionHistoryResponseDto
} from '../dto/transaction-response.dto';

@ApiTags('Transactions')
@Controller('v1/transactions')
@ApiBearerAuth('access-token')
export class TransactionsController {
  private readonly logger = new Logger(TransactionsController.name);

  constructor(
    private readonly transactionService: TransactionService,
  ) {
    this.logger.log('Transactions controller initialized with service layer');
  }

  @Post('validate')
  @ApiOperation({ summary: 'Validate a transaction request' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction validation result',
    type: TransactionValidationResponseDto,
  })
  async validateTransaction(
    @Body() validateDto: ValidateTransactionDto,
    @Headers('authorization') authHeader: string
  ): Promise<TransactionValidationResponseDto> {
    this.logger.log(`Validating transaction for card: ${validateDto.card_id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    const request = TransactionMapper.toValidateTransactionRequest(validateDto);
    const result = await this.transactionService.validateTransaction(request, token);
    return TransactionMapper.toValidationResponseDto(result);
  }

  @Post('process')
  @ApiOperation({ summary: 'Process a validated transaction' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Transaction processed successfully',
    type: TransactionProcessResponseDto,
  })
  async processTransaction(
    @Body() processDto: ProcessTransactionDto,
    @Headers('authorization') authHeader: string
  ): Promise<TransactionProcessResponseDto> {
    this.logger.log(`Processing transaction for card: ${processDto.card_id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    const request = TransactionMapper.toProcessTransactionRequest(processDto);
    const result = await this.transactionService.processTransaction(request, token);
    return TransactionMapper.toProcessResponseDto(result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction details by ID' })
  @ApiParam({ name: 'id', description: 'Transaction ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction details',
    type: TransactionResponseDto,
  })
  async getTransaction(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ): Promise<TransactionResponseDto> {
    this.logger.log(`Getting transaction details for ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    const transaction = await this.transactionService.getTransaction(id, token);
    return TransactionMapper.toTransactionResponseDto(transaction);
  }

  @Get()
  @ApiOperation({ summary: 'Get transaction history' })
  @ApiQuery({ name: 'cardId', required: false, description: 'Filter by card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Filter by organization ID' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of records to return' })
  @ApiQuery({ name: 'offset', required: false, description: 'Number of records to skip' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction history',
    type: TransactionHistoryResponseDto,
  })
  async getTransactionHistory(
    @Query() queryDto: TransactionHistoryQueryDto,
    @Headers('authorization') authHeader: string
  ): Promise<TransactionHistoryResponseDto> {
    this.logger.log('Getting transaction history with filters:', JSON.stringify(queryDto));
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    const query = TransactionMapper.toTransactionHistoryQuery(queryDto);
    const result = await this.transactionService.getTransactionHistory(query, token);
    return TransactionMapper.toHistoryResponseDto(result);
  }
}