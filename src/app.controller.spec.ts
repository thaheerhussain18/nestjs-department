/**
 * AppController Unit Tests - Gold Standard
 * 
 * ✅ Tests main application controller
 * ✅ Verifies basic application endpoints
 * ✅ All dependencies mocked
 * ✅ Tests ONE controller only
 */

import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController - Unit Tests', () => {
  let controller: AppController;
  let mockAppService: jest.Mocked<AppService>;

  beforeEach(async () => {
    // Arrange - Create fresh mocks for each test
    mockAppService = {
      getHello: jest.fn(),
    } as any;

    // Arrange - Create test module with mocked dependencies only
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        { provide: AppService, useValue: mockAppService },
      ],
    }).compile();

    controller = module.get<AppController>(AppController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getHello() - GET /', () => {
    describe('Happy Path', () => {
      it('should return "Hello World!" from service', () => {
        // Arrange
        mockAppService.getHello.mockReturnValue('Hello World!');

        // Act
        const result = controller.getHello();

        // Assert
        expect(result).toBe('Hello World!');
        expect(mockAppService.getHello).toHaveBeenCalledTimes(1);
      });
    });
  });
});
