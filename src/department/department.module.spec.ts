/**
 * DepartmentModule Unit Tests - Gold Standard
 * 
 * ✅ Tests department module configuration
 * ✅ Verifies proper controllers and providers registration
 * ✅ Ensures module compiles without errors
 * ✅ Validates all dependencies are available
 */

import { Test, TestingModule } from '@nestjs/testing';
import { DepartmentModule } from './department.module';
import { DepartmentController } from './department.controller';
import { DepartmentService } from './department.service';
import { DepartmentServiceRelatedFunctions } from './utility/department-service-utilities';
import { PrismaService } from '../prismaservice';

describe('DepartmentModule - Unit Tests', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [DepartmentModule],
    }).compile();
  });

  afterEach(async () => {
    if (module) {
      await module.close();
    }
  });

  describe('Module Configuration', () => {
    describe('Happy Path', () => {
      it('should compile the module', () => {
        // Assert
        expect(module).toBeDefined();
      });

      it('should have DepartmentController', () => {
        // Act
        const controller = module.get<DepartmentController>(DepartmentController);

        // Assert
        expect(controller).toBeDefined();
        expect(controller).toBeInstanceOf(DepartmentController);
      });

      it('should have DepartmentService', () => {
        // Act
        const service = module.get<DepartmentService>(DepartmentService);

        // Assert
        expect(service).toBeDefined();
        expect(service).toBeInstanceOf(DepartmentService);
      });

      it('should have DepartmentServiceRelatedFunctions', () => {
        // Act
        const utilities = module.get<DepartmentServiceRelatedFunctions>(
          DepartmentServiceRelatedFunctions,
        );

        // Assert
        expect(utilities).toBeDefined();
        expect(utilities).toBeInstanceOf(DepartmentServiceRelatedFunctions);
      });

      it('should have PrismaService', () => {
        // Act
        const prisma = module.get<PrismaService>(PrismaService);

        // Assert
        expect(prisma).toBeDefined();
        expect(prisma.constructor.name).toBe('PrismaService');
      });
    });
  });

  describe('Dependency Injection', () => {
    describe('Happy Path', () => {
      it('should successfully resolve DepartmentService with all dependencies', () => {
        // Act
        const service = module.get<DepartmentService>(DepartmentService);

        // Assert - Service should be created without errors
        expect(service).toBeDefined();
        expect(service).toBeInstanceOf(DepartmentService);
      });

      it('should successfully resolve DepartmentController with DepartmentService', () => {
        // Act
        const controller = module.get<DepartmentController>(DepartmentController);

        // Assert - Controller should be created without errors
        expect(controller).toBeDefined();
        expect(controller).toBeInstanceOf(DepartmentController);
      });

      it('should successfully resolve DepartmentServiceRelatedFunctions with PrismaService', () => {
        // Act
        const utilities = module.get<DepartmentServiceRelatedFunctions>(
          DepartmentServiceRelatedFunctions,
        );

        // Assert - Utilities should be created without errors
        expect(utilities).toBeDefined();
        expect(utilities).toBeInstanceOf(DepartmentServiceRelatedFunctions);
      });

      it('should create singleton instances (same instance returned)', () => {
        // Act
        const service1 = module.get<DepartmentService>(DepartmentService);
        const service2 = module.get<DepartmentService>(DepartmentService);

        // Assert - Should return the same instance
        expect(service1).toBe(service2);
      });
    });
  });

  describe('Module Metadata', () => {
    describe('Happy Path', () => {
      it('should declare DepartmentController in controllers', () => {
        // Act
        const controllers = Reflect.getMetadata('controllers', DepartmentModule) || [];

        // Assert
        expect(controllers).toContain(DepartmentController);
        expect(controllers.length).toBe(1);
      });

      it('should declare all required providers', () => {
        // Act
        const providers = Reflect.getMetadata('providers', DepartmentModule) || [];
        const providerNames = providers.map((p: any) => 
          typeof p === 'function' ? p.name : p?.provide?.name || 'unknown'
        );

        // Assert
        expect(providerNames).toContain('DepartmentService');
        expect(providerNames).toContain('PrismaService');
        expect(providerNames).toContain('DepartmentServiceRelatedFunctions');
        expect(providers.length).toBe(3);
      });
    });
  });
});
