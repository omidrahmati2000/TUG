import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { API_CONSTANTS, WebhookStatus } from '../../../core/constants/api.constants';

export class WebhookResponseDto {
  @ApiProperty({ description: 'Whether the transaction was processed successfully' })
  success: boolean;

  @ApiPropertyOptional({ description: 'Generated transaction ID' })
  transactionId?: string;

  @ApiProperty({ 
    description: 'Transaction processing status',
    enum: API_CONSTANTS.WEBHOOK_STATUS
  })
  status: WebhookStatus;

  @ApiPropertyOptional({ description: 'Error message if transaction failed' })
  error?: string;

  @ApiPropertyOptional({ description: 'Organization balance after transaction' })
  balanceAfter?: number;

  @ApiProperty({ description: 'Processing timestamp (ISO format)' })
  timestamp: string;
}