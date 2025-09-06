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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CardsService } from './cards.service';
import { CardStatus } from './card.entity';

@ApiTags('Cards')
@Controller('cards')
export class CardsController {
  private readonly logger = new Logger(CardsController.name);

  constructor(private readonly cardsService: CardsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new card' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Card created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid card data',
  })
  async createCard(
    @Body() cardData: {
      organizationId: string;
      cardHolderName: string;
      cardType?: string;
      dailyLimit?: number;
      weeklyLimit?: number;
      monthlyLimit?: number;
      expiryDate?: string;
    }
  ) {
    this.logger.log(`Creating card for organization: ${cardData.organizationId}`);
    
    const data = {
      ...cardData,
      expiryDate: cardData.expiryDate ? new Date(cardData.expiryDate) : undefined,
    };
    
    return this.cardsService.createCard(data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get card by ID' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Card not found',
  })
  async getCardById(
    @Param('id') id: string,
    @Query('organizationId') organizationId?: string,
  ) {
    return this.cardsService.findById(id, organizationId);
  }

  @Get('number/:cardNumber')
  @ApiOperation({ summary: 'Get card by card number (for POS terminals)' })
  @ApiParam({ name: 'cardNumber', description: 'Card number' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Card not found',
  })
  async getCardByNumber(@Param('cardNumber') cardNumber: string) {
    return this.cardsService.findByCardNumber(cardNumber);
  }

  @Get('organization/:organizationId')
  @ApiOperation({ summary: 'Get cards for an organization' })
  @ApiParam({ name: 'organizationId', description: 'Organization ID' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 20, max: 100)' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by card status' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cards retrieved successfully',
  })
  async getCardsByOrganization(
    @Param('organizationId') organizationId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: CardStatus,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;
    
    return this.cardsService.findByOrganization(organizationId, pageNumber, limitNumber, status);
  }

  @Post('validate')
  @ApiOperation({ summary: 'Validate card for transaction' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card validation result',
  })
  async validateCardForTransaction(
    @Body() validationData: {
      cardNumber: string;
      amount: number;
      stationId?: string;
      fuelType?: string;
      location?: string;
    }
  ) {
    return this.cardsService.validateCardForTransaction(
      validationData.cardNumber,
      validationData.amount,
      {
        stationId: validationData.stationId,
        fuelType: validationData.fuelType,
        location: validationData.location,
      }
    );
  }

  @Post('verify-pin')
  @ApiOperation({ summary: 'Verify card PIN' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'PIN verification result',
  })
  async verifyCardPin(
    @Body() pinData: { cardNumber: string; pin: string }
  ) {
    const isValid = await this.cardsService.verifyCardPin(pinData.cardNumber, pinData.pin);
    return { valid: isValid };
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Activate card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card activated successfully',
  })
  async activateCard(
    @Param('id') id: string,
    @Query('organizationId') organizationId?: string,
  ) {
    this.logger.log(`Activating card: ${id}`);
    return this.cardsService.activateCard(id, organizationId);
  }

  @Patch(':id/block')
  @ApiOperation({ summary: 'Block card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card blocked successfully',
  })
  async blockCard(
    @Param('id') id: string,
    @Body() blockData: { reason: string },
    @Query('organizationId') organizationId?: string,
  ) {
    this.logger.log(`Blocking card: ${id} - Reason: ${blockData.reason}`);
    return this.cardsService.blockCard(id, blockData.reason, organizationId);
  }

  @Patch(':id/unblock')
  @ApiOperation({ summary: 'Unblock card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card unblocked successfully',
  })
  async unblockCard(
    @Param('id') id: string,
    @Query('organizationId') organizationId?: string,
  ) {
    this.logger.log(`Unblocking card: ${id}`);
    return this.cardsService.unblockCard(id, organizationId);
  }

  @Put(':id/limits')
  @ApiOperation({ summary: 'Update card limits' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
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
    },
    @Query('organizationId') organizationId?: string,
  ) {
    this.logger.log(`Updating limits for card: ${id}`, limits);
    return this.cardsService.updateCardLimits(id, limits, organizationId);
  }

  @Put(':id/pin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Set card PIN' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'PIN set successfully',
  })
  async setCardPin(
    @Param('id') id: string,
    @Body() pinData: { pin: string },
    @Query('organizationId') organizationId?: string,
  ) {
    this.logger.log(`Setting PIN for card: ${id}`);
    await this.cardsService.setCardPin(id, pinData.pin, organizationId);
  }

  @Put(':id/extend')
  @ApiOperation({ summary: 'Extend card expiry date' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card extended successfully',
  })
  async extendCard(
    @Param('id') id: string,
    @Body() extendData: { expiryDate: string },
    @Query('organizationId') organizationId?: string,
  ) {
    this.logger.log(`Extending card: ${id} - New expiry: ${extendData.expiryDate}`);
    return this.cardsService.extendCard(id, new Date(extendData.expiryDate), organizationId);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Organization ID for security filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card cancelled successfully',
  })
  async cancelCard(
    @Param('id') id: string,
    @Body() cancelData: { reason: string },
    @Query('organizationId') organizationId?: string,
  ) {
    this.logger.log(`Cancelling card: ${id} - Reason: ${cancelData.reason}`);
    return this.cardsService.cancelCard(id, cancelData.reason, organizationId);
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
    @Body() usageData: { amount: number; transactionId: string }
  ) {
    return this.cardsService.updateCardUsage(id, usageData.amount, usageData.transactionId);
  }

  @Get('organization/:organizationId/stats')
  @ApiOperation({ summary: 'Get organization card statistics' })
  @ApiParam({ name: 'organizationId', description: 'Organization ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card statistics retrieved successfully',
  })
  async getOrganizationCardStats(@Param('organizationId') organizationId: string) {
    return this.cardsService.getOrganizationCardStats(organizationId);
  }

  @Get('system/near-expiry')
  @ApiOperation({ summary: 'Get cards near expiry' })
  @ApiQuery({ name: 'days', required: false, description: 'Days until expiry (default: 30)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cards near expiry retrieved successfully',
  })
  async getCardsNearExpiry(@Query('days') days?: string) {
    const daysNumber = days ? parseInt(days, 10) : 30;
    return this.cardsService.getCardsNearExpiry(daysNumber);
  }

  @Post('system/reset-limits')
  @ApiOperation({ summary: 'Perform scheduled limit reset (system operation)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Limit reset completed',
  })
  async performScheduledLimitReset() {
    this.logger.log('Manual scheduled limit reset triggered');
    return this.cardsService.performScheduledLimitReset();
  }

  @Patch(':id/reset-limits')
  @ApiOperation({ summary: 'Reset limits for specific card' })
  @ApiParam({ name: 'id', description: 'Card ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Card limits reset successfully',
  })
  async resetCardLimits(@Param('id') id: string) {
    this.logger.log(`Resetting limits for card: ${id}`);
    return this.cardsService.resetCardLimits(id);
  }
}