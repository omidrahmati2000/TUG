import {
  Controller,
  Post,
  Body,
  Headers,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { ProxyService } from '../../proxy/proxy.service';
import { TransactionWebhookDto } from '../dto/webhook.dto';
import { WebhookResponseDto } from '../dto/webhook-response.dto';

@ApiTags('Webhooks')
@Controller('v1/transactions')
export class TransactionWebhookController {
  private readonly logger = new Logger(TransactionWebhookController.name);

  constructor(private readonly proxyService: ProxyService) {}

  @Post('webhook')
  @ApiOperation({
    summary: 'Process transaction webhook',
    description: 'Receives and processes transaction webhooks from fuel stations'
  })
  @ApiHeader({
    name: 'X-API-Key',
    description: 'Webhook API key for authentication',
    required: true
  })
  @ApiHeader({
    name: 'X-Station-Code',
    description: 'Station code identifying the source station',
    required: true
  })
  @ApiHeader({
    name: 'X-Idempotency-Key',
    description: 'Idempotency key to prevent duplicate processing',
    required: false
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Transaction processed successfully',
    type: WebhookResponseDto
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Invalid API key' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request data' })
  @ApiResponse({ status: HttpStatus.SERVICE_UNAVAILABLE, description: 'Transaction service unavailable' })
  async processWebhook(
    @Body() dto: TransactionWebhookDto,
    @Headers('x-api-key') apiKey: string,
    @Headers('x-station-code') stationCode: string,
    @Headers('x-idempotency-key') idempotencyKey?: string,
  ) {
    this.logger.log(`Processing webhook for transaction: ${dto.transactionRef}, station: ${stationCode}`);

    try {
      const proxyResponse = await this.proxyService.proxyRequest('transactions', {
        method: 'POST',
        url: '/webhook',
        headers: {
          'X-API-Key': apiKey,
          'X-Station-Code': stationCode,
          'X-Idempotency-Key': idempotencyKey,
        },
        body: dto,
      });

      this.logger.log(`Webhook processing completed with status: ${proxyResponse.status}`);
      return proxyResponse.data;

    } catch (error) {
      this.logger.error(`Webhook processing failed:`, error.message);
      
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Transaction webhook processing failed',
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }
}