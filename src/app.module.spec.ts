/**
 * AppModule Unit Tests - Gold Standard
 * 
 * ✅ Tests main application module configuration
 * ✅ Verifies proper module imports and providers
 * ✅ Ensures module compiles without errors
 */

import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DepartmentModule } from './department/department.module';

describe('AppModule - Unit Tests', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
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

      it('should have AppController', () => {
        // Act
        const controller = module.get<AppController>(AppController);

        // Assert
        expect(controller).toBeDefined();
        expect(controller).toBeInstanceOf(AppController);
      });

      it('should have AppService', () => {
        // Act
        const service = module.get<AppService>(AppService);

        // Assert
        expect(service).toBeDefined();
        expect(service).toBeInstanceOf(AppService);
      });

      it('should import DepartmentModule', () => {
        // Act
        const imports = Reflect.getMetadata('imports', AppModule) || [];

        // Assert
        expect(imports).toContain(DepartmentModule);
      });
    });
  });

  describe('Module Architecture', () => {
    describe('Happy Path', () => {
      it('should properly import DepartmentModule', () => {
        // Act
        const imports = Reflect.getMetadata('imports', AppModule) || [];

        // Assert - DepartmentModule should be in imports
        expect(imports).toContain(DepartmentModule);
        expect(imports.length).toBeGreaterThan(0);
      });

      it('should only declare AppController in controllers array', () => {
        // Act
        const controllers = Reflect.getMetadata('controllers', AppModule) || [];
        const controllerNames = controllers.map((c: any) => c.name);

        // Assert - Should only have AppController, not DepartmentController
        expect(controllerNames).toContain('AppController');
        expect(controllerNames).not.toContain('DepartmentController');
      });

      it('should have AppService as a provider', () => {
        // Act
        const providers = Reflect.getMetadata('providers', AppModule) || [];
        const providerNames = providers.map((p: any) => 
          typeof p === 'function' ? p.name : p?.provide?.name || 'unknown'
        );

        // Assert - Should have AppService
        expect(providerNames).toContain('AppService');
      });
    });
  });
});
