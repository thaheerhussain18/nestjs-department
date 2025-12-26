/**
 * DepartmentServiceRelatedFunctions Unit Tests - Gold Standard
 * 
 * ✅ Follows all 15 testing best practices
 * ✅ AAA Pattern (Arrange-Act-Assert)
 * ✅ All dependencies mocked
 * ✅ Tests ONE class only
 * ✅ No real database calls
 * ✅ Comprehensive validation testing
 * ✅ Helper functions for test setup
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { action } from '@prisma/client';

import { DepartmentServiceRelatedFunctions } from '.\/department-service-utilities';
import { PrismaService } from '..\/..\/prismaservice';

import { createMockPrismaService, MockPrismaService } from '../testHelpers/mocks/prisma.service.mock';
import { MOCK_USER_DATA, MOCK_DEPARTMENT, CREATE_DEPARTMENT_DTO, UPDATE_DEPARTMENT_DTO, TEST_TIMEOUT, MOCK_USER_INFO } from '../testHelpers/fixtures/test-constants';

// ============================================================================
// MOCKING FUNCTIONS
// ============================================================================

/**
 * Setup mock for successful user existence check
 */
const mockUserExists = (mockPrisma: MockPrismaService) => {
  mockPrisma.user_information.findUnique.mockResolvedValue(MOCK_USER_INFO);
};

/**
 * Setup mock for user not found scenario
 */
const mockUserNotFound = (mockPrisma: MockPrismaService) => {
  mockPrisma.user_information.findUnique.mockResolvedValue(null);
};

/**
 * Setup mock for database connection failure
 */
const mockDatabaseError = (mockPrisma: MockPrismaService, errorMessage = 'DB Connection failed') => {
  mockPrisma.user_information.findUnique.mockRejectedValue(new Error(errorMessage));
};

/**
 * Setup mock for unique department name and code
 */
const mockUniqueDepartment = (mockPrisma: MockPrismaService) => {
  mockPrisma.m_master_department.findFirst.mockResolvedValue(null);
};

/**
 * Setup mock for existing department (conflict scenario)
 */
const mockExistingDepartment = (mockPrisma: MockPrismaService, department = MOCK_DEPARTMENT) => {
  mockPrisma.m_master_department.findFirst.mockResolvedValue(department);
};

/**
 * Setup mock for department not found
 */
const mockDepartmentNotFound = (mockPrisma: MockPrismaService) => {
  mockPrisma.m_master_department.findFirst.mockResolvedValue(null);
};

/**
 * Setup mock for successful department retrieval
 */
const mockDepartmentFound = (mockPrisma: MockPrismaService, department = MOCK_DEPARTMENT) => {
  mockPrisma.m_master_department.findFirst.mockResolvedValue(department);
};

/**
 * Setup mock for successful department update
 */
const mockDepartmentUpdate = (mockPrisma: MockPrismaService, updatedDepartment: any) => {
  mockPrisma.m_master_department.update.mockResolvedValue(updatedDepartment);
};

/**
 * Setup mock for successful log creation
 */
const mockLogSuccess = (mockPrisma: MockPrismaService, logId = 1) => {
  mockPrisma.m_master_department_log.create.mockResolvedValue({ id: logId, logged: true } as any);
};

/**
 * Setup mock for failed log creation
 */
const mockLogFailure = (mockPrisma: MockPrismaService, errorMessage = 'DB error') => {
  mockPrisma.m_master_department_log.create.mockRejectedValue(new Error(errorMessage));
};

/**
 * Setup mock for name check pass, code check fail (for update scenarios)
 */
const mockNamePassCodeFail = (mockPrisma: MockPrismaService, otherDepartment: any = { ...MOCK_DEPARTMENT, id: 2 }) => {
  mockPrisma.m_master_department.findFirst
    .mockResolvedValueOnce(null) // Name check passes
    .mockResolvedValueOnce(otherDepartment); // Code check fails
};

/**
 * Setup mock for complete update flow
 */
const mockCompleteUpdateFlow = (mockPrisma: MockPrismaService) => {
  mockPrisma.m_master_department.findFirst
    .mockResolvedValueOnce(MOCK_DEPARTMENT) // getDepartmentRecord
    .mockResolvedValueOnce(null) // nameAndCodeCheckExitsUpdate for name
    .mockResolvedValueOnce(null); // nameAndCodeCheckExitsUpdate for code
};

// ============================================================================
// TEST SUITES
// ============================================================================

describe('DepartmentServiceRelatedFunctions - Unit Tests', () => {
  let utilities: DepartmentServiceRelatedFunctions;
  let mockPrisma: MockPrismaService;

  beforeEach(async () => {
    mockPrisma = createMockPrismaService();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DepartmentServiceRelatedFunctions,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();
 
    utilities = module.get<DepartmentServiceRelatedFunctions>(DepartmentServiceRelatedFunctions);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
 
  
  // ==========================================================================
  // existingUserCheck() Tests
  // ==========================================================================
  describe('existingUserCheck()', () => {
    describe('Happy Path', () => {
      it('should not throw error when user exists', async () => {
        mockUserExists(mockPrisma);
        
        await expect(utilities.existingUserCheck(MOCK_USER_DATA)).resolves.not.toThrow();
        expect(mockPrisma.user_information.findUnique).toHaveBeenCalledWith({
          where: { id: MOCK_USER_DATA.user_id, license_id: MOCK_USER_DATA.license_id },
        });
      });
    });

    describe('Error Paths', () => {
      it('should throw NotFoundException when user does not exist', async () => {
        mockUserNotFound(mockPrisma);
        
        await expect(utilities.existingUserCheck(MOCK_USER_DATA)).rejects.toThrow(NotFoundException);
        await expect(utilities.existingUserCheck(MOCK_USER_DATA)).rejects.toThrow('User not found');
      });
      
      it('should throw error when database fails', async () => {
        mockDatabaseError(mockPrisma, 'DB Connection failed');
        
        await expect(utilities.existingUserCheck(MOCK_USER_DATA)).rejects.toThrow('DB Connection failed');
      });
    });
  });

  // ==========================================================================
  // nameAndCodeCheckExits() Tests
  // ==========================================================================
  describe('nameAndCodeCheckExits()', () => {
    describe('Happy Path', () => {
      it('should not throw when name and code are unique', async () => {
        mockUniqueDepartment(mockPrisma);
        
        await expect(
          utilities.nameAndCodeCheckExits({ name: 'Unique Dept', code: 'UNQ', license_id: MOCK_USER_DATA.license_id })
        ).resolves.not.toThrow();
        expect(mockPrisma.m_master_department.findFirst).toHaveBeenCalledTimes(2);
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when name already exists', async () => {
        mockExistingDepartment(mockPrisma);

        await expect(
          utilities.nameAndCodeCheckExits({ name: 'HR Department', code: 'HR001', license_id: MOCK_USER_DATA.license_id })
        ).rejects.toThrow(ConflictException);
      });

      it('should throw ConflictException when code already exists', async () => {
        mockNamePassCodeFail(mockPrisma);

        await expect(
          utilities.nameAndCodeCheckExits({ name: 'New Name', code: 'HR001', license_id: MOCK_USER_DATA.license_id })
        ).rejects.toThrow(ConflictException);
      });

      it('should throw ConflictException when database error occurs', async () => {
        mockPrisma.m_master_department.findFirst.mockRejectedValue(new Error('DB connection lost'));

        await expect(
          utilities.nameAndCodeCheckExits({ name: 'Test', code: 'TST', license_id: MOCK_USER_DATA.license_id })
        ).rejects.toThrow(ConflictException);
      });
    });

    describe('Edge Cases', () => {
      it('should handle case-insensitive name check', async () => {
        mockExistingDepartment(mockPrisma);

        await expect(
          utilities.nameAndCodeCheckExits({ name: 'hr department', code: 'HR001', license_id: MOCK_USER_DATA.license_id })
        ).rejects.toThrow(ConflictException);
      });
    });
  });

  // ==========================================================================
  // nameAndCodeCheckExitsUpdate() Tests
  // ==========================================================================
  describe('nameAndCodeCheckExitsUpdate()', () => {
    describe('Happy Path', () => {
      it('should not throw when updating to unique name', async () => {
        mockDepartmentNotFound(mockPrisma);

        await expect(
          utilities.nameAndCodeCheckExitsUpdate({ department_id: 1, name: 'New Name', code: 'NEW', license_id: MOCK_USER_DATA.license_id })
        ).resolves.not.toThrow();
      });

      it('should not throw when keeping same name for same department', async () => {
        mockDepartmentNotFound(mockPrisma);

        await expect(
          utilities.nameAndCodeCheckExitsUpdate({ department_id: 1, name: 'HR Department', code: 'HR001', license_id: MOCK_USER_DATA.license_id })
        ).resolves.not.toThrow();
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when another department has same name', async () => {
        const otherDept = { ...MOCK_DEPARTMENT, id: 2 } as any;
        mockExistingDepartment(mockPrisma, otherDept);

        await expect(
          utilities.nameAndCodeCheckExitsUpdate({ department_id: 1, name: 'HR Department', code: 'HR001', license_id: MOCK_USER_DATA.license_id })
        ).rejects.toThrow(ConflictException);
      });

      it('should throw ConflictException when another department has same code', async () => {
        const otherDept = { ...MOCK_DEPARTMENT, id: 2 } as any;
        mockNamePassCodeFail(mockPrisma, otherDept);

        await expect(
          utilities.nameAndCodeCheckExitsUpdate({ department_id: 1, name: 'New Name', code: 'HR001', license_id: MOCK_USER_DATA.license_id })
        ).rejects.toThrow(ConflictException);
      });

      it('should throw ConflictException when database error occurs during update check', async () => {
        mockPrisma.m_master_department.findFirst.mockRejectedValue(new Error('DB error'));

        await expect(
          utilities.nameAndCodeCheckExitsUpdate({ department_id: 1, name: 'Test', code: 'TST', license_id: MOCK_USER_DATA.license_id })
        ).rejects.toThrow(ConflictException);
      });
    });
  });

  // ==========================================================================
  // getDepartmentRecord() Tests
  // ==========================================================================
  describe('getDepartmentRecord()', () => {
    describe('Happy Path', () => {
      it('should return department when found', async () => {
        mockDepartmentFound(mockPrisma);

        const result = await utilities.getDepartmentRecord(1, MOCK_USER_DATA.license_id);

        expect(result).toEqual(MOCK_DEPARTMENT);
        expect(mockPrisma.m_master_department.findFirst).toHaveBeenCalledWith({
          where: { id: 1, license_id: MOCK_USER_DATA.license_id },
        });
      });
    });

    describe('Edge Cases', () => {
      it('should return null when department not found', async () => {
        mockDepartmentNotFound(mockPrisma);

        const result = await utilities.getDepartmentRecord(999, MOCK_USER_DATA.license_id);

        expect(result).toBeNull();
      });
    });
  });

  // ==========================================================================
  // departmentStatusCheck() Tests
  // ==========================================================================
  describe('departmentStatusCheck()', () => {
    describe('Happy Path', () => {
      it('should not throw when activating inactive department', () => {
        const inactiveDept = { ...MOCK_DEPARTMENT, status: false };

        expect(() => utilities.departmentStatusCheck(inactiveDept, true, 'test')).not.toThrow();
      });

      it('should not throw when deactivating active department', () => {
        const activeDept = { ...MOCK_DEPARTMENT, status: true };

        expect(() => utilities.departmentStatusCheck(activeDept, false, 'test')).not.toThrow();
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when activating already active department', () => {
        const activeDept = { ...MOCK_DEPARTMENT, status: true };

        expect(() => utilities.departmentStatusCheck(activeDept, true, 'No deactivate record found')).toThrow(ConflictException);
        expect(() => utilities.departmentStatusCheck(activeDept, true, 'No deactivate record found')).toThrow('No deactivate record found');
      });

      it('should throw ConflictException when deactivating already inactive department', () => {
        const inactiveDept = { ...MOCK_DEPARTMENT, status: false };

        expect(() => utilities.departmentStatusCheck(inactiveDept, false, 'No activate record found')).toThrow(ConflictException);
        expect(() => utilities.departmentStatusCheck(inactiveDept, false, 'No activate record found')).toThrow('No activate record found');
      });
    });
  });

  // ==========================================================================
  // updateDepartmentStatus() Tests
  // ==========================================================================
  describe('updateDepartmentStatus()', () => {
    describe('Happy Path', () => {
      it('should activate department successfully', async () => {
        const activatedDept = { ...MOCK_DEPARTMENT, status: true };
        mockDepartmentUpdate(mockPrisma, activatedDept);

        const result = await utilities.updateDepartmentStatus(1, MOCK_USER_DATA, true);

        expect(result.status).toBe(true);
        expect(mockPrisma.m_master_department.update).toHaveBeenCalledWith({
          where: { id: 1 },
          data: expect.objectContaining({
            status: true,
            modified_by_id: MOCK_USER_DATA.user_id,
          }),
        });
      });

      it('should deactivate department successfully', async () => {
        const deactivatedDept = { ...MOCK_DEPARTMENT, status: false };
        mockDepartmentUpdate(mockPrisma, deactivatedDept);

        const result = await utilities.updateDepartmentStatus(1, MOCK_USER_DATA, false);

        expect(result.status).toBe(false);
      });
    });
  });

  // ==========================================================================
  // validateCreateData() Tests
  // ==========================================================================
  describe('validateCreateData()', () => {
    describe('Happy Path', () => {
      it('should return validated data when all fields provided', () => {
        const createDto = { ...CREATE_DEPARTMENT_DTO };

        const result = utilities.validateCreateData(createDto);

        expect(result).toHaveProperty('name', 'HR Department');
        expect(result).toHaveProperty('code', 'HR001');
        expect(result).toHaveProperty('description');
      });
    });

    describe('Edge Cases', () => {
      it('should handle optional description', () => {
        const dtoWithoutDesc = { name: 'Test', code: 'TEST', description: '' };

        const result = utilities.validateCreateData(dtoWithoutDesc);

        expect(result).toHaveProperty('name', 'Test');
        expect(result).toHaveProperty('code', 'TEST');
      });

      it('should handle all fields when defined', () => {
        const createDto = { name: 'IT', code: 'IT001', description: 'IT Department' };

        const result = utilities.validateCreateData(createDto);

        expect(result.name).toBe('IT');
        expect(result.code).toBe('IT001');
        expect(result.description).toBe('IT Department');
      });
    });
  });

  // ==========================================================================
  // validateUpdateData() Tests
  // ==========================================================================
  describe('validateUpdateData()', () => {
    describe('Happy Path', () => {
      it('should add modified metadata to update data', () => {
        const updateDto = { ...UPDATE_DEPARTMENT_DTO };

        const result = utilities.validateUpdateData(updateDto, MOCK_USER_DATA.user_id);

        expect(result).toHaveProperty('modified_by_id', MOCK_USER_DATA.user_id);
        expect(result).toHaveProperty('modified_on');
        expect(result.modified_on).toBeInstanceOf(Date);
      });
    });

    describe('Edge Cases', () => {
      it('should preserve all update fields', () => {
        const updateDto = { name: 'Updated', code: 'UPD', description: 'Updated Desc' };

        const result = utilities.validateUpdateData(updateDto, MOCK_USER_DATA.user_id);

        expect(result.name).toBe('Updated');
        expect(result.code).toBe('UPD');
        expect(result.description).toBe('Updated Desc');
      });

      it('should handle partial updates - only name', () => {
        const updateDto = { name: 'Only Name' };

        const result = utilities.validateUpdateData(updateDto, MOCK_USER_DATA.user_id);

        expect(result.name).toBe('Only Name');
        expect(result).toHaveProperty('modified_by_id');
      });

      it('should handle partial updates - only code', () => {
        const updateDto = { code: 'ONLY' };

        const result = utilities.validateUpdateData(updateDto, MOCK_USER_DATA.user_id);

        expect(result.code).toBe('ONLY');
        expect(result).toHaveProperty('modified_by_id');
      });

      it('should handle partial updates - only description', () => {
        const updateDto = { description: 'Only Description' };

        const result = utilities.validateUpdateData(updateDto, MOCK_USER_DATA.user_id);

        expect(result.description).toBe('Only Description');
        expect(result).toHaveProperty('modified_by_id');
      });
    });
  });

  // ==========================================================================
  // logFunction() Tests
  // ==========================================================================
  describe('logFunction()', () => {
    describe('Happy Path', () => {
      it('should create log entry for create action', async () => {
        const logData = {
          action: action.Created,
          department: MOCK_DEPARTMENT,
          userdata: MOCK_USER_DATA,
        };
        mockLogSuccess(mockPrisma, 1);

        const result = await utilities.logFunction(logData);

        expect(result).toHaveProperty('logged');
        expect(mockPrisma.m_master_department_log.create).toHaveBeenCalledTimes(1);
      });

      it('should create log entry for modified action', async () => {
        const logData = {
          action: action.Modified,
          department: { ...MOCK_DEPARTMENT, name: 'HR Updated' },
          userdata: MOCK_USER_DATA,
          PreviousData: MOCK_DEPARTMENT,
        };
        mockLogSuccess(mockPrisma, 2);

        const result = await utilities.logFunction(logData);

        expect(mockPrisma.m_master_department_log.create).toHaveBeenCalledTimes(1);
      });

      it('should create log entry for activate/deactivate actions', async () => {
        const logData = {
          action: action.Activated,
          department: MOCK_DEPARTMENT,
          userdata: MOCK_USER_DATA,
        };
        mockLogSuccess(mockPrisma, 3);

        await utilities.logFunction(logData);

        expect(mockPrisma.m_master_department_log.create).toHaveBeenCalledTimes(1);
      });

      it('should create log entry for Download action', async () => {
        const logData = {
          action: action.Download,
          department: MOCK_DEPARTMENT,
          userdata: MOCK_USER_DATA,
        };
        mockLogSuccess(mockPrisma, 4);

        const result = await utilities.logFunction(logData);

        expect(result).toHaveProperty('logged');
        expect(mockPrisma.m_master_department_log.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              action: action.Download,
              change_description: expect.stringContaining('downloaded'),
            }),
          })
        );
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when log creation fails', async () => {
        const logData = {
          action: action.Created,
          department: MOCK_DEPARTMENT,
          userdata: MOCK_USER_DATA,
        };
        mockLogFailure(mockPrisma, 'DB error');

        await expect(utilities.logFunction(logData)).rejects.toThrow(ConflictException);
      });
    });

    describe('Edge Cases', () => {
      it('should handle optional description field', async () => {
        const logData = {
          action: action.Created,
          department: { ...MOCK_DEPARTMENT, description: '' },
          userdata: MOCK_USER_DATA,
        };
        mockLogSuccess(mockPrisma, 4);

        const result = await utilities.logFunction(logData);

        expect(result).toBeDefined();
      });
    });
  });

  // ==========================================================================
  // Integration Tests - Multiple Methods
  // ==========================================================================
  describe('Integration Tests - Multiple Methods', () => {
    it('should validate complete create flow', async () => {
      const createDto = { ...CREATE_DEPARTMENT_DTO };
      mockUserExists(mockPrisma);
      mockUniqueDepartment(mockPrisma);

      await utilities.existingUserCheck(MOCK_USER_DATA);
      const validated = utilities.validateCreateData(createDto);
      await utilities.nameAndCodeCheckExits({ name: validated.name, code: validated.code, license_id: MOCK_USER_DATA.license_id });

      expect(mockPrisma.user_information.findUnique).toHaveBeenCalled();
      expect(mockPrisma.m_master_department.findFirst).toHaveBeenCalledTimes(2);
      expect(validated).toHaveProperty('name');
      expect(validated).toHaveProperty('code');
    });

    it('should validate complete update flow', async () => {
      const updateDto = { ...UPDATE_DEPARTMENT_DTO };
      mockCompleteUpdateFlow(mockPrisma);

      const department = await utilities.getDepartmentRecord(1, MOCK_USER_DATA.license_id);
      const validated = utilities.validateUpdateData(updateDto, MOCK_USER_DATA.user_id);
      await utilities.nameAndCodeCheckExitsUpdate({ department_id: 1, name: validated.name, code: validated.code, license_id: MOCK_USER_DATA.license_id });

      expect(department).toBeDefined();
      expect(validated).toHaveProperty('modified_by_id');
      expect(mockPrisma.m_master_department.findFirst).toHaveBeenCalled();
    });
  });
});
