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
import { CardService } from '../services/card.service';

@ApiTags('Cards')
@Controller('v1/cards')
@ApiBearerAuth('access-token')
export class CardsController {
  private readonly logger = new Logger(CardsController.name);

  constructor(
    private readonly cardService: CardService,
  ) {
    this.logger.log('Cards controller initialized with service layer');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get card information by ID' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card information retrieved successfully',
  })
  async getCardInfo(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ) {
    this.logger.log(`Getting card info for ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.cardService.getCard(id, token);
  }

  @Get(':id/usage')
  @ApiOperation({ summary: 'Get card usage statistics' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card usage statistics retrieved successfully',
  })
  async getCardUsage(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ) {
    this.logger.log(`Getting card usage for ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.cardService.getCardUsage(id, token);
  }

  @Get(':id/validate')
  @ApiOperation({ summary: 'Validate card status and balance' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card validation result',
  })
  async validateCard(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ) {
    this.logger.log(`Validating card ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.cardService.validateCard(id, token);
  }

  @Get(':id/limits')
  @ApiOperation({ summary: 'Get card limits and restrictions' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card limits retrieved successfully',
  })
  async getCardLimits(
    @Param('id') id: string,
    @Headers('authorization') authHeader: string
  ) {
    this.logger.log(`Getting card limits for ID: ${id}`);
    
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      throw new HttpException('Authorization token required', HttpStatus.UNAUTHORIZED);
    }

    return this.cardService.getCardLimits(id, token);
  }
}