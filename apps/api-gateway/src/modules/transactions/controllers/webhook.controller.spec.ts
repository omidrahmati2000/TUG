import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { TransactionWebhookController } from './webhook.controller';
import { ProxyService } from '../../proxy/proxy.service';
import { TransactionWebhookDto } from '../dto/webhook.dto';

describe('TransactionWebhookController', () => {
  let controller: TransactionWebhookController;
  let proxyService: ProxyService;

  const mockProxyService = {
    proxyRequest: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionWebhookController],
      providers: [
        {
          provide: ProxyService,
          useValue: mockProxyService,
        },
      ],
    }).compile();

    controller = module.get<TransactionWebhookController>(TransactionWebhookController);
    proxyService = module.get<ProxyService>(ProxyService);

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processWebhook', () => {
    const validWebhookDto: TransactionWebhookDto = {
      transactionRef: 'TXN-STATION_001-1234-20240101-120000-ABCD',
      cardNumber: '4532123456789012',
      amount: 50.75,
      currency: 'USD',
      fuelType: 'DIESEL',
      fuelQuantity: 25.5,
      fuelUnitPrice: 1.99,
      timestamp: new Date().toISOString(),
      stationReference: 'PUMP-001-001',
      metadata: {
        pumpId: '001',
        attendantId: 'ATT001',
      },
    };

    const headers = {
      apiKey: 'valid-api-key-123',
      stationCode: 'STATION_001',
      idempotencyKey: 'webhook-idempotency-key-123',
    };

    describe('Successful Processing', () => {
      it('should process webhook successfully with all headers', async () => {
        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-123',
            status: 'APPROVED',
            balanceAfter: 949.25,
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        const result = await controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
          headers.idempotencyKey,
        );

        expect(result).toEqual(mockProxyResponse.data);
        expect(proxyService.proxyRequest).toHaveBeenCalledWith('transactions', {
          method: 'POST',
          url: '/webhook',
          headers: {
            'X-API-Key': headers.apiKey,
            'X-Station-Code': headers.stationCode,
            'X-Idempotency-Key': headers.idempotencyKey,
          },
          body: validWebhookDto,
        });
        expect(proxyService.proxyRequest).toHaveBeenCalledTimes(1);
      });

      it('should process webhook successfully without idempotency key', async () => {
        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-456',
            status: 'APPROVED',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        const result = await controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
          undefined, // No idempotency key
        );

        expect(result).toEqual(mockProxyResponse.data);
        expect(proxyService.proxyRequest).toHaveBeenCalledWith('transactions', {
          method: 'POST',
          url: '/webhook',
          headers: {
            'X-API-Key': headers.apiKey,
            'X-Station-Code': headers.stationCode,
            'X-Idempotency-Key': undefined,
          },
          body: validWebhookDto,
        });
      });

      it('should handle minimal valid webhook data', async () => {
        const minimalDto: TransactionWebhookDto = {
          transactionRef: 'TXN-STATION_002-5678-20240101-130000-EFGH',
          cardNumber: '4532987654321098',
          amount: 25.00,
          currency: 'USD',
          timestamp: new Date().toISOString(),
          stationReference: 'PUMP-002-002',
        };

        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-789',
            status: 'APPROVED',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        const result = await controller.processWebhook(
          minimalDto,
          headers.apiKey,
          headers.stationCode,
        );

        expect(result).toEqual(mockProxyResponse.data);
        expect(proxyService.proxyRequest).toHaveBeenCalledWith('transactions', {
          method: 'POST',
          url: '/webhook',
          headers: {
            'X-API-Key': headers.apiKey,
            'X-Station-Code': headers.stationCode,
            'X-Idempotency-Key': undefined,
          },
          body: minimalDto,
        });
      });
    });

    describe('Error Handling', () => {
      it('should handle proxy service throwing HttpException', async () => {
        const httpException = new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
        mockProxyService.proxyRequest.mockRejectedValue(httpException);

        await expect(
          controller.processWebhook(
            validWebhookDto,
            headers.apiKey,
            headers.stationCode,
            headers.idempotencyKey,
          ),
        ).rejects.toThrow(httpException);

        expect(proxyService.proxyRequest).toHaveBeenCalledTimes(1);
      });

      it('should handle generic proxy service errors', async () => {
        const genericError = new Error('Network connection failed');
        mockProxyService.proxyRequest.mockRejectedValue(genericError);

        await expect(
          controller.processWebhook(
            validWebhookDto,
            headers.apiKey,
            headers.stationCode,
            headers.idempotencyKey,
          ),
        ).rejects.toThrow(
          new HttpException(
            'Transaction webhook processing failed',
            HttpStatus.SERVICE_UNAVAILABLE,
          ),
        );

        expect(proxyService.proxyRequest).toHaveBeenCalledTimes(1);
      });

      it('should handle proxy service timeout', async () => {
        const timeoutError = new Error('Request timeout');
        mockProxyService.proxyRequest.mockRejectedValue(timeoutError);

        await expect(
          controller.processWebhook(
            validWebhookDto,
            headers.apiKey,
            headers.stationCode,
          ),
        ).rejects.toThrow(HttpException);

        expect(proxyService.proxyRequest).toHaveBeenCalledTimes(1);
      });

      it('should handle invalid API key scenario', async () => {
        const unauthorizedError = new HttpException(
          'Invalid API key',
          HttpStatus.UNAUTHORIZED,
        );
        mockProxyService.proxyRequest.mockRejectedValue(unauthorizedError);

        await expect(
          controller.processWebhook(
            validWebhookDto,
            'invalid-api-key',
            headers.stationCode,
            headers.idempotencyKey,
          ),
        ).rejects.toThrow(unauthorizedError);
      });

      it('should handle transaction service unavailable', async () => {
        const serviceUnavailableError = new HttpException(
          'Service temporarily unavailable',
          HttpStatus.SERVICE_UNAVAILABLE,
        );
        mockProxyService.proxyRequest.mockRejectedValue(serviceUnavailableError);

        await expect(
          controller.processWebhook(
            validWebhookDto,
            headers.apiKey,
            headers.stationCode,
          ),
        ).rejects.toThrow(serviceUnavailableError);
      });
    });

    describe('Edge Cases', () => {
      it('should handle large transaction amounts', async () => {
        const largeAmountDto: TransactionWebhookDto = {
          ...validWebhookDto,
          amount: 999999.99,
          fuelQuantity: 500000,
          fuelUnitPrice: 1.99,
        };

        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-large',
            status: 'APPROVED',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        const result = await controller.processWebhook(
          largeAmountDto,
          headers.apiKey,
          headers.stationCode,
        );

        expect(result).toEqual(mockProxyResponse.data);
      });

      it('should handle special characters in station reference', async () => {
        const specialCharDto: TransactionWebhookDto = {
          ...validWebhookDto,
          stationReference: 'PUMP-001-002_SPECIAL-CHARS@#$',
          metadata: {
            notes: 'Transaction with special characters: àáâãäåæçèéêë',
          },
        };

        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-special',
            status: 'APPROVED',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        const result = await controller.processWebhook(
          specialCharDto,
          headers.apiKey,
          headers.stationCode,
        );

        expect(result).toEqual(mockProxyResponse.data);
      });

      it('should handle very long idempotency keys', async () => {
        const longIdempotencyKey = 'a'.repeat(255); // Maximum length key

        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-long-key',
            status: 'APPROVED',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        const result = await controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
          longIdempotencyKey,
        );

        expect(result).toEqual(mockProxyResponse.data);
        expect(proxyService.proxyRequest).toHaveBeenCalledWith('transactions', {
          method: 'POST',
          url: '/webhook',
          headers: {
            'X-API-Key': headers.apiKey,
            'X-Station-Code': headers.stationCode,
            'X-Idempotency-Key': longIdempotencyKey,
          },
          body: validWebhookDto,
        });
      });
    });

    describe('Performance and Concurrent Scenarios', () => {
      it('should handle multiple concurrent webhook requests', async () => {
        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-concurrent',
            status: 'APPROVED',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        // Create multiple concurrent requests
        const requests = Array.from({ length: 10 }, (_, index) => 
          controller.processWebhook(
            {
              ...validWebhookDto,
              transactionRef: `TXN-CONCURRENT-${index}-20240101-120000-ABCD`,
            },
            headers.apiKey,
            headers.stationCode,
            `idempotency-key-${index}`,
          )
        );

        const results = await Promise.all(requests);

        expect(results).toHaveLength(10);
        results.forEach((result) => {
          expect(result).toEqual(mockProxyResponse.data);
        });
        expect(proxyService.proxyRequest).toHaveBeenCalledTimes(10);
      });

      it('should handle rapid sequential requests with same idempotency key', async () => {
        const mockProxyResponse = {
          status: 200,
          data: {
            success: true,
            transactionId: 'txn-uuid-duplicate',
            status: 'APPROVED',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

        const sameIdempotencyKey = 'duplicate-key-123';

        // Make multiple requests with the same idempotency key
        const request1 = controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
          sameIdempotencyKey,
        );

        const request2 = controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
          sameIdempotencyKey,
        );

        const [result1, result2] = await Promise.all([request1, request2]);

        expect(result1).toEqual(mockProxyResponse.data);
        expect(result2).toEqual(mockProxyResponse.data);
        expect(proxyService.proxyRequest).toHaveBeenCalledTimes(2);
      });
    });

    describe('Response Validation', () => {
      it('should handle transaction rejection response', async () => {
        const rejectionResponse = {
          status: 200,
          data: {
            success: false,
            transactionId: 'txn-uuid-rejected',
            status: 'REJECTED',
            error: 'Insufficient balance',
            rejectionReason: 'Card daily limit exceeded',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(rejectionResponse);

        const result = await controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
          headers.idempotencyKey,
        );

        expect(result).toEqual(rejectionResponse.data);
        expect(result.success).toBe(false);
        expect(result.status).toBe('REJECTED');
        expect(result.error).toBe('Insufficient balance');
      });

      it('should handle partial success responses', async () => {
        const partialResponse = {
          status: 202, // Accepted but processing
          data: {
            success: true,
            transactionId: 'txn-uuid-processing',
            status: 'PROCESSING',
            message: 'Transaction accepted for processing',
          },
        };

        mockProxyService.proxyRequest.mockResolvedValue(partialResponse);

        const result = await controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
        );

        expect(result).toEqual(partialResponse.data);
        expect(result.status).toBe('PROCESSING');
      });
    });
  });

  describe('Constructor and Initialization', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have proxyService injected', () => {
      expect(proxyService).toBeDefined();
    });
  });

  describe('Logging', () => {
    it('should log webhook processing start and completion', async () => {
      const loggerSpy = jest.spyOn(controller['logger'], 'log').mockImplementation();
      const loggerErrorSpy = jest.spyOn(controller['logger'], 'error').mockImplementation();

      const mockProxyResponse = {
        status: 200,
        data: { success: true, transactionId: 'txn-123', status: 'APPROVED' },
      };

      mockProxyService.proxyRequest.mockResolvedValue(mockProxyResponse);

      await controller.processWebhook(
        validWebhookDto,
        headers.apiKey,
        headers.stationCode,
        headers.idempotencyKey,
      );

      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Processing webhook for transaction'),
      );
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Webhook processing completed with status'),
      );
      expect(loggerErrorSpy).not.toHaveBeenCalled();

      loggerSpy.mockRestore();
      loggerErrorSpy.mockRestore();
    });

    it('should log errors when webhook processing fails', async () => {
      const loggerSpy = jest.spyOn(controller['logger'], 'log').mockImplementation();
      const loggerErrorSpy = jest.spyOn(controller['logger'], 'error').mockImplementation();

      const error = new Error('Test error');
      mockProxyService.proxyRequest.mockRejectedValue(error);

      try {
        await controller.processWebhook(
          validWebhookDto,
          headers.apiKey,
          headers.stationCode,
          headers.idempotencyKey,
        );
      } catch (e) {
        // Expected to throw
      }

      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Processing webhook for transaction'),
      );
      expect(loggerErrorSpy).toHaveBeenCalledWith(
        'Webhook processing failed:',
        error.message,
      );

      loggerSpy.mockRestore();
      loggerErrorSpy.mockRestore();
    });
  });
});