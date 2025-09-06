import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CardsService } from './cards.service';
import { CardStatus } from './card.entity';

@ApiTags('Cards HTTP API')
@Controller('api/v1/cards')
export class CardsHttpController {
  private readonly logger = new Logger(CardsHttpController.name);

  constructor(private readonly cardsService: CardsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new card' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Card created successfully',
  })
  async createCard(
    @Body() createCardDto: {
      organizationId: string;
      cardHolderName: string;
      cardType?: string;
      dailyLimit?: number;
      weeklyLimit?: number;
      monthlyLimit?: number;
      expiryDate?: string;
    }
  ) {
    const cardData = {
      ...createCardDto,
      expiryDate: createCardDto.expiryDate ? new Date(createCardDto.expiryDate) : undefined,
    };

    return this.cardsService.createCard(cardData);
  }

  @Get('validate')
  @ApiOperation({ summary: 'Validate card for transaction' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card validation result',
  })
  async validateCard(
    @Query('cardNumber') cardNumber: string,
    @Query('amount') amount: string,
    @Query('stationId') stationId?: string,
    @Query('fuelType') fuelType?: string,
    @Query('location') location?: string
  ) {
    const amountNum = parseFloat(amount);
    
    return this.cardsService.validateCardForTransaction(
      cardNumber,
      amountNum,
      {
        stationId,
        fuelType,
        location,
      }
    );
  }

  @Post('verify-pin')
  @ApiOperation({ summary: 'Verify card PIN' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'PIN verification result',
  })
  async verifyPin(
    @Body() verifyPinDto: { cardNumber: string; pin: string }
  ) {
    const isValid = await this.cardsService.verifyCardPin(
      verifyPinDto.cardNumber, 
      verifyPinDto.pin
    );
    
    return { valid: isValid };
  }

  @Get('number/:cardNumber')
  @ApiOperation({ summary: 'Get card by number' })
  @ApiParam({ name: 'cardNumber', description: 'Card number' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card retrieved successfully',
  })
  async getCardByNumber(@Param('cardNumber') cardNumber: string) {
    return this.cardsService.findByCardNumber(cardNumber);
  }

  @Get('organization/:organizationId')
  @ApiOperation({ summary: 'Get cards for an organization' })
  @ApiParam({ name: 'organizationId', description: 'Organization ID' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cards retrieved successfully',
  })
  async getCardsByOrganization(
    @Param('organizationId') organizationId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: CardStatus
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;
    
    return this.cardsService.findByOrganization(organizationId, pageNumber, limitNumber, status);
  }

  @Post(':id/update-usage')
  @ApiOperation({ summary: 'Update card usage after transaction' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card usage updated successfully',
  })
  async updateCardUsage(
    @Param('id') id: string,
    @Body() updateUsageDto: { amount: number; transactionId: string }
  ) {
    return this.cardsService.updateCardUsage(
      id, 
      updateUsageDto.amount, 
      updateUsageDto.transactionId
    );
  }

  @Get('organization/:organizationId/stats')
  @ApiOperation({ summary: 'Get organization card statistics' })
  @ApiParam({ name: 'organizationId', description: 'Organization ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card statistics retrieved successfully',
  })
  async getOrganizationStats(@Param('organizationId') organizationId: string) {
    return this.cardsService.getOrganizationCardStats(organizationId);
  }

  @Get('system/near-expiry')
  @ApiOperation({ summary: 'Get cards near expiry' })
  @ApiQuery({ name: 'days', required: false, description: 'Days until expiry' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cards near expiry retrieved successfully',
  })
  async getCardsNearExpiry(@Query('days') days?: string) {
    const daysNumber = days ? parseInt(days, 10) : 30;
    return this.cardsService.getCardsNearExpiry(daysNumber);
  }

  @Put(':id/activate')
  @ApiOperation({ summary: 'Activate card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card activated successfully',
  })
  async activateCard(@Param('id') id: string) {
    return this.cardsService.activateCard(id);
  }

  @Put(':id/block')
  @ApiOperation({ summary: 'Block card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card blocked successfully',
  })
  async blockCard(
    @Param('id') id: string,
    @Body() blockDto: { reason: string }
  ) {
    return this.cardsService.blockCard(id, blockDto.reason);
  }

  @Put(':id/unblock')
  @ApiOperation({ summary: 'Unblock card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card unblocked successfully',
  })
  async unblockCard(@Param('id') id: string) {
    return this.cardsService.unblockCard(id);
  }

  @Put(':id/limits')
  @ApiOperation({ summary: 'Update card limits' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card limits updated successfully',
  })
  async updateCardLimits(
    @Param('id') id: string,
    @Body() limits: {
      dailyLimit?: number;
      weeklyLimit?: number;
      monthlyLimit?: number;
    }
  ) {
    return this.cardsService.updateCardLimits(id, limits);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get card by ID' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card retrieved successfully',
  })
  async getCardById(@Param('id') id: string) {
    return this.cardsService.findById(id);
  }
}