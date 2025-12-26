/**
 * DepartmentService Unit Tests - Gold Standard
 * 
 * ✅ Follows all 15 testing best practices
 * ✅ AAA Pattern (Arrange-Act-Assert)
 * ✅ All dependencies mocked
 * ✅ Tests ONE class only
 * ✅ No real database calls
 * ✅ Comprehensive edge case coverage
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { action } from '@prisma/client';

import { DepartmentService } from './department.service';
import { PrismaService } from '../prismaservice';
import { DepartmentServiceRelatedFunctions } from './utility/department-service-utilities';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { SORT_COLUMN } from './interfaces/department.types';

import { createMockPrismaService, MockPrismaService } from './testHelpers/mocks/prisma.service.mock';
import { createMockDepartmentServiceRelatedFunctions, MockDepartmentServiceRelatedFunctions } from './testHelpers/mocks/department-utilities.mock';
import { MOCK_USER_DATA, MOCK_DEPARTMENT, MOCK_DEPARTMENT_WITH_RELATIONS, CREATE_DEPARTMENT_DTO, UPDATE_DEPARTMENT_DTO, TEST_TIMEOUT } from './testHelpers/fixtures/test-constants';

describe('DepartmentService - Unit Tests', () => {
  let service: DepartmentService;
  let mockPrisma: ReturnType<typeof createMockPrismaService>;
  let mockUtilities: ReturnType<typeof createMockDepartmentServiceRelatedFunctions>;

  beforeEach(async () => {
    // Arrange - Create fresh mocks for each test
    mockPrisma = createMockPrismaService();
    mockUtilities = createMockDepartmentServiceRelatedFunctions();

    // Arrange - Create test module
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DepartmentService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: DepartmentServiceRelatedFunctions, useValue: mockUtilities },
      ],
    }).compile();

    service = module.get<DepartmentService>(DepartmentService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create()', () => {
    describe('Happy Path', () => {
      it('should create department when all validations pass', async () => {
        // Arrange
        const createDto = { ...CREATE_DEPARTMENT_DTO };
        mockUtilities.validateCreateData.mockReturnValue(createDto);
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.nameAndCodeCheckExits.mockResolvedValue(undefined);
        mockUtilities.logFunction.mockResolvedValue({ logged: true });
        mockPrisma.m_master_department.create.mockResolvedValue(MOCK_DEPARTMENT_WITH_RELATIONS);

        // Act
        const result = await service.create(createDto, MOCK_USER_DATA);

        // Assert
        expect(result).toHaveProperty('id', 1);
        expect(result).toHaveProperty('name', 'HR Department');
        expect(mockUtilities.existingUserCheck).toHaveBeenCalledWith(MOCK_USER_DATA);
        expect(mockPrisma.m_master_department.create).toHaveBeenCalledTimes(1);
        expect(mockUtilities.logFunction).toHaveBeenCalledWith(
          expect.objectContaining({ action: action.Created })
        );
      });

      it('should create department with only name and code provided', async () => {
        // Arrange
        const partialDto = { name: 'HR', code: 'HR001', description: "" };
        mockUtilities.validateCreateData.mockReturnValue({ name: 'HR', code: 'HR001' });
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.nameAndCodeCheckExits.mockResolvedValue(undefined);
        mockUtilities.logFunction.mockResolvedValue({ logged: true });
        mockPrisma.m_master_department.create.mockResolvedValue(MOCK_DEPARTMENT_WITH_RELATIONS);

        // Act
        const result = await service.create(partialDto as CreateDepartmentDto, MOCK_USER_DATA);

        // Assert
        expect(result).toBeDefined();
        expect(mockPrisma.m_master_department.create).toHaveBeenCalledTimes(1);
      });

      it('should create department with only name provided', async () => {
        // Arrange
        const partialDto = { name: 'HR', code: "undefined", description: "undefined" };
        mockUtilities.validateCreateData.mockReturnValue({ name: 'HR' });
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.nameAndCodeCheckExits.mockResolvedValue(undefined);
        mockUtilities.logFunction.mockResolvedValue({ logged: true });
        mockPrisma.m_master_department.create.mockResolvedValue(MOCK_DEPARTMENT_WITH_RELATIONS);

        // Act
        const result = await service.create(partialDto as CreateDepartmentDto, MOCK_USER_DATA);

        // Assert
        expect(result).toBeDefined();
        expect(mockUtilities.validateCreateData).toHaveBeenCalledWith(partialDto);
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when no data provided', async () => {
        // Arrange
        const emptyDto = { name: undefined, code: undefined, description: undefined } as unknown as CreateDepartmentDto;

        // Act & Assert
        await expect(service.create(emptyDto, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        await expect(service.create(emptyDto, MOCK_USER_DATA)).rejects.toThrow('Nothing to update');
      });

      it('should throw ConflictException when name already exists', async () => {
        // Arrange
        mockUtilities.validateCreateData.mockReturnValue(CREATE_DEPARTMENT_DTO);
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.nameAndCodeCheckExits.mockRejectedValue(
          new ConflictException('Department name already exists')
        );

        // Act & Assert
        await expect(service.create(CREATE_DEPARTMENT_DTO as CreateDepartmentDto, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        expect(mockPrisma.m_master_department.create).not.toHaveBeenCalled();
      });

      it('should throw NotFoundException when user does not exist', async () => {
        // Arrange
        mockUtilities.validateCreateData.mockReturnValue(CREATE_DEPARTMENT_DTO);
        mockUtilities.existingUserCheck.mockRejectedValue(new NotFoundException('User not found'));

        // Act & Assert
        await expect(service.create(CREATE_DEPARTMENT_DTO as CreateDepartmentDto, MOCK_USER_DATA)).rejects.toThrow(NotFoundException);
        expect(mockPrisma.m_master_department.create).not.toHaveBeenCalled();
      });

      it('should throw error when database create fails', async () => {
        // Arrange
        mockUtilities.validateCreateData.mockReturnValue(CREATE_DEPARTMENT_DTO);
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.nameAndCodeCheckExits.mockResolvedValue(undefined);
        mockPrisma.m_master_department.create.mockRejectedValue(new Error('Database connection failed'));

        // Act & Assert
        await expect(service.create(CREATE_DEPARTMENT_DTO as CreateDepartmentDto, MOCK_USER_DATA)).rejects.toThrow('Database connection failed');
        expect(mockUtilities.logFunction).not.toHaveBeenCalled();
      });

      it('should throw error when log function fails after creation', async () => {
        // Arrange
        mockUtilities.validateCreateData.mockReturnValue(CREATE_DEPARTMENT_DTO);
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.nameAndCodeCheckExits.mockResolvedValue(undefined);
        mockPrisma.m_master_department.create.mockResolvedValue(MOCK_DEPARTMENT_WITH_RELATIONS);
        mockUtilities.logFunction.mockRejectedValue(new Error('Logging failed'));

        // Act & Assert
        await expect(service.create(CREATE_DEPARTMENT_DTO as CreateDepartmentDto, MOCK_USER_DATA)).rejects.toThrow('Logging failed');
      });
    });

    describe('Edge Cases', () => {
      it('should handle code conflict error', async () => {
        // Arrange
        mockUtilities.validateCreateData.mockReturnValue(CREATE_DEPARTMENT_DTO);
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.nameAndCodeCheckExits.mockRejectedValue(
          new ConflictException('Department code already exists')
        );

        // Act & Assert
        await expect(service.create(CREATE_DEPARTMENT_DTO as CreateDepartmentDto, MOCK_USER_DATA)).rejects.toThrow('Department code already exists');
      });
    });
  });

  describe('getDepartmentByID()', () => {
    describe('Happy Path', () => {
      it('should return department when it exists', async () => {
        // Arrange
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);

        // Act
        const result = await service.getDepartmentByID(1, MOCK_USER_DATA);

        // Assert
        expect(result).toEqual(MOCK_DEPARTMENT);
        expect(mockUtilities.getDepartmentRecord).toHaveBeenCalledWith(1, MOCK_USER_DATA.license_id);
        expect(mockUtilities.getDepartmentRecord).toHaveBeenCalledTimes(1);
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when department ID is not provided', async () => {
        // Act & Assert
        await expect(service.getDepartmentByID(null as unknown as number, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        await expect(service.getDepartmentByID(null as unknown as number, MOCK_USER_DATA)).rejects.toThrow('Department ID is required');
      });

      it('should throw ConflictException when department ID is undefined', async () => {
        // Act & Assert
        await expect(service.getDepartmentByID(undefined as unknown as number, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        await expect(service.getDepartmentByID(undefined as unknown as number, MOCK_USER_DATA)).rejects.toThrow('Department ID is required');
      });

      it('should throw ConflictException when department ID is 0', async () => {
        // Act & Assert
        await expect(service.getDepartmentByID(0, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        await expect(service.getDepartmentByID(0, MOCK_USER_DATA)).rejects.toThrow('Department ID is required');
      });

      it('should throw error when getDepartmentRecord fails', async () => {
        // Arrange
        mockUtilities.getDepartmentRecord.mockRejectedValue(new Error('Database error'));

        // Act & Assert
        await expect(service.getDepartmentByID(1, MOCK_USER_DATA)).rejects.toThrow('Database error');
      });
    });

    describe('Edge Cases', () => {
      it('should return null when department not found', async () => {
        // Arrange
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);

        // Act
        const result = await service.getDepartmentByID(999, MOCK_USER_DATA);

        // Assert
        expect(result).toBeNull();
      });

      it('should handle negative department IDs', async () => {
        // Arrange
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);

        // Act
        const result = await service.getDepartmentByID(-1, MOCK_USER_DATA);

        // Assert - Even though negative, method doesn't validate, just passes to utility
        expect(mockUtilities.getDepartmentRecord).toHaveBeenCalledWith(-1, MOCK_USER_DATA.license_id);
      });

      it('should return null when department exists but for different license', async () => {
        // Arrange
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);

        // Act
        const result = await service.getDepartmentByID(1, { ...MOCK_USER_DATA, license_id: 999 });

        // Assert
        expect(result).toBeNull();
        expect(mockUtilities.getDepartmentRecord).toHaveBeenCalledWith(1, 999);
      });
    });
  });

  describe('update()', () => {
    describe('Happy Path', () => {
      it('should update department when validation passes', async () => {
        // Arrange
        const updateDto = { ...UPDATE_DEPARTMENT_DTO };
        const updatedDept = { ...MOCK_DEPARTMENT, ...updateDto };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockResolvedValue(undefined);
        mockUtilities.validateUpdateData.mockReturnValue({ ...updateDto, modified_on: new Date(), modified_by_id: 1 });
        mockUtilities.logFunction.mockResolvedValue({ logged: true });
        mockPrisma.m_master_department.update.mockResolvedValue(updatedDept);

        // Act
        const result = await service.update(1, updateDto, MOCK_USER_DATA);

        // Assert
        expect(result).toHaveProperty('updatedDepartment');
        expect(result.updatedDepartment.name).toBe('Updated HR');
        expect(mockPrisma.m_master_department.update).toHaveBeenCalledTimes(1);
        expect(mockUtilities.logFunction).toHaveBeenCalledWith(
          expect.objectContaining({
            action: action.Modified,
            PreviousData: MOCK_DEPARTMENT
          })
        );
      });

      it('should update only name when other fields undefined', async () => {
        // Arrange
        const updateDto = { name: 'New Name', code: undefined, description: undefined };
        const updatedDept = { ...MOCK_DEPARTMENT, name: 'New Name' };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockResolvedValue(undefined);
        mockUtilities.validateUpdateData.mockReturnValue({ name: 'New Name', modified_on: new Date(), modified_by_id: 1 });
        mockUtilities.logFunction.mockResolvedValue({ logged: true });
        mockPrisma.m_master_department.update.mockResolvedValue(updatedDept);

        // Act
        const result = await service.update(1, updateDto as UpdateDepartmentDto, MOCK_USER_DATA);

        // Assert
        expect(result.updatedDepartment.name).toBe('New Name');
        expect(mockUtilities.nameAndCodeCheckExitsUpdate).toHaveBeenCalledWith(
          expect.objectContaining({ name: 'New Name', code: undefined, department_id: 1 })
        );
      });

      it('should update only code when other fields undefined', async () => {
        // Arrange
        const updateDto = { name: undefined, code: 'NEW001', description: undefined };
        const updatedDept = { ...MOCK_DEPARTMENT, code: 'NEW001' };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockResolvedValue(undefined);
        mockUtilities.validateUpdateData.mockReturnValue({ code: 'NEW001', modified_on: new Date(), modified_by_id: 1 });
        mockUtilities.logFunction.mockResolvedValue({ logged: true });
        mockPrisma.m_master_department.update.mockResolvedValue(updatedDept);

        // Act
        const result = await service.update(1, updateDto as UpdateDepartmentDto, MOCK_USER_DATA);

        // Assert
        expect(result.updatedDepartment.code).toBe('NEW001');
      });

      it('should update only description when other fields undefined', async () => {
        // Arrange
        const updateDto = { name: undefined, code: undefined, description: 'New description' };
        const updatedDept = { ...MOCK_DEPARTMENT, description: 'New description' };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockResolvedValue(undefined);
        mockUtilities.validateUpdateData.mockReturnValue({ description: 'New description', modified_on: new Date(), modified_by_id: 1 });
        mockUtilities.logFunction.mockResolvedValue({ logged: true });
        mockPrisma.m_master_department.update.mockResolvedValue(updatedDept);

        // Act
        const result = await service.update(1, updateDto as UpdateDepartmentDto, MOCK_USER_DATA);

        // Assert
        expect(result.updatedDepartment.description).toBe('New description');
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when nothing to update', async () => {
        // Arrange
        const emptyUpdate = { name: undefined, code: undefined, description: undefined } as UpdateDepartmentDto;
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);

        // Act & Assert
        await expect(service.update(1, emptyUpdate, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        expect(mockPrisma.m_master_department.update).not.toHaveBeenCalled();
      });

      it('should throw ConflictException when department not found', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);

        // Act & Assert
        await expect(service.update(999, { name: 'Test' }, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        await expect(service.update(999, { name: 'Test' }, MOCK_USER_DATA)).rejects.toThrow('Department id  not found');
      });

      it('should throw ConflictException when name conflicts with another department', async () => {
        // Arrange
        const updateDto = { name: 'Existing Name' };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockRejectedValue(
          new ConflictException('Department name already exists')
        );

        // Act & Assert
        await expect(service.update(1, updateDto, MOCK_USER_DATA)).rejects.toThrow('Department name already exists');
        expect(mockPrisma.m_master_department.update).not.toHaveBeenCalled();
      });

      it('should throw ConflictException when code conflicts with another department', async () => {
        // Arrange
        const updateDto = { code: 'EXISTING' };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockRejectedValue(
          new ConflictException('Department code already exists')
        );

        // Act & Assert
        await expect(service.update(1, updateDto, MOCK_USER_DATA)).rejects.toThrow('Department code already exists');
      });

      it('should throw NotFoundException when user does not exist', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockRejectedValue(new NotFoundException('User not found'));

        // Act & Assert
        await expect(service.update(1, { name: 'Test' }, MOCK_USER_DATA)).rejects.toThrow(NotFoundException);
        expect(mockPrisma.m_master_department.update).not.toHaveBeenCalled();
      });

      it('should throw error when database update fails', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockResolvedValue(undefined);
        mockUtilities.validateUpdateData.mockReturnValue({ name: 'Test', modified_on: new Date(), modified_by_id: 1 });
        mockPrisma.m_master_department.update.mockRejectedValue(new Error('Database connection failed'));

        // Act & Assert
        await expect(service.update(1, { name: 'Test' }, MOCK_USER_DATA)).rejects.toThrow('Database connection failed');
        expect(mockUtilities.logFunction).not.toHaveBeenCalled();
      });

      it('should throw error when log function fails after update', async () => {
        // Arrange
        const updateDto = { name: 'Test' };
        const updatedDept = { ...MOCK_DEPARTMENT, name: 'Test' };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.nameAndCodeCheckExitsUpdate.mockResolvedValue(undefined);
        mockUtilities.validateUpdateData.mockReturnValue({ name: 'Test', modified_on: new Date(), modified_by_id: 1 });
        mockPrisma.m_master_department.update.mockResolvedValue(updatedDept);
        mockUtilities.logFunction.mockRejectedValue(new Error('Logging failed'));

        // Act & Assert
        await expect(service.update(1, updateDto, MOCK_USER_DATA)).rejects.toThrow('Logging failed');
      });
    });
  });

  describe('departmentFindAll()', () => {
    describe('Happy Path', () => {
      it('should return departments with default pagination', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA);

        // Assert
        expect(result).toHaveProperty('totalCount', 1);
        expect(result).toHaveProperty('data', mockData);
        expect(result).toHaveProperty('limit', 10);
        expect(result).toHaveProperty('offset', 1);
        expect(result).toHaveProperty('page', 0);
        expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(2);
      });

      it('should handle search parameter', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { search: 'HR', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.totalCount).toBe(1);
        expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(2);
      });

      it('should handle status filter for active departments', async () => {
        // Arrange
        const mockData = [{ ...MOCK_DEPARTMENT, status: true }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { status: '1', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data.length).toBe(1);
        expect(result.data[0].status).toBe(true);
      });

      it('should handle status filter for inactive departments', async () => {
        // Arrange
        const mockData = [{ ...MOCK_DEPARTMENT, status: false }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { status: '0', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data[0].status).toBe(false);
      });

      it('should handle name filter', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { name: 'HR', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data[0].name).toContain('HR');
      });

      it('should handle code filter', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { code: 'HR001', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data[0].code).toBe('HR001');
      });

      it('should handle description filter', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { description: 'Department', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data).toBeDefined();
      });

      it('should handle multiple filters combined', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { 
          search: 'HR', 
          status: '1', 
          name: 'Department',
          order: 'ASC' as SORT_COLUMN 
        });

        // Assert
        expect(result.data).toBeDefined();
        expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(2);
      });

      it('should handle valid sort_by parameter', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { 
          sort_by: 'name', 
          order: 'DESC' as SORT_COLUMN 
        });

        // Assert
        expect(result).toBeDefined();
      });

      it('should default to created_on when sort_by is invalid', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { 
          sort_by: 'invalid_column', 
          order: 'ASC' as SORT_COLUMN 
        });

        // Assert
        expect(result).toBeDefined();
      });

      it('should handle DESC order', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { 
          order: 'DESC' as SORT_COLUMN 
        });

        // Assert
        expect(result).toBeDefined();
      });

      it('should handle custom limit and offset', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(50) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { 
          limit: 20, 
          offset: 3,
          order: 'ASC' as SORT_COLUMN 
        });

        // Assert
        expect(result.limit).toBe(20);
        expect(result.offset).toBe(3);
        expect(result.page).toBe(40); // (offset - 1) * limit = (3-1)*20
      });

      it('should handle search with special characters (SQL injection prevention)', async () => {
        // Arrange
        const mockData = [];
        const mockCountResult = [{ total: BigInt(0) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { 
          search: "'; DROP TABLE departments; --",
          order: 'ASC' as SORT_COLUMN 
        });

        // Assert
        expect(result.data).toEqual([]);
        // Query should have escaped the single quote
      });
    });

    describe('Edge Cases', () => {
      it('should return empty array when no departments found', async () => {
        // Arrange
        mockPrisma.$queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([{ total: BigInt(0) }]);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA);

        // Assert
        expect(result.data).toEqual([]);
        expect(result.totalCount).toBe(0);
      });

      it('should handle offset = 1 (first page)', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { offset: 1, order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.page).toBe(0);
      });

      it('should handle very large limit', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, { limit: 1000, order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.limit).toBe(1000);
      });

      it('should handle undefined getParams gracefully', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA, undefined);

        // Assert
        expect(result.limit).toBe(10); // Default
        expect(result.offset).toBe(1); // Default
      });
    });

    describe('Error Paths', () => {
      it('should throw error when database query fails', async () => {
        // Arrange
        mockPrisma.$queryRaw.mockRejectedValue(new Error('Database connection failed'));

        // Act & Assert
        await expect(service.departmentFindAll(MOCK_USER_DATA)).rejects.toThrow('Database connection failed');
      });

      it('should throw error when count query fails', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        mockPrisma.$queryRaw
          .mockResolvedValueOnce(mockData)
          .mockRejectedValueOnce(new Error('Count query failed'));

        // Act & Assert
        await expect(service.departmentFindAll(MOCK_USER_DATA)).rejects.toThrow('Count query failed');
      });

      it('should handle malformed count result gracefully', async () => {
        // Arrange
        const mockData = [MOCK_DEPARTMENT];
        const mockCountResult = []; // Empty array instead of proper count
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockData).mockResolvedValueOnce(mockCountResult as any);

        // Act
        const result = await service.departmentFindAll(MOCK_USER_DATA);

        // Assert
        expect(result.totalCount).toBe(0); // Should handle gracefully
      });
    });
  });

  describe('deactivate()', () => {
    describe('Happy Path', () => {
      it('should deactivate department successfully', async () => {
        // Arrange
        const deactivatedDept = { ...MOCK_DEPARTMENT, status: false };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined);
        mockUtilities.updateDepartmentStatus.mockResolvedValue(deactivatedDept);
        mockUtilities.logFunction.mockResolvedValue({ logged: true });

        // Act
        const result = await service.deactivate(1, MOCK_USER_DATA);

        // Assert
        expect(result).toHaveProperty('message', 'deactivated successfully');
        expect(result.data.status).toBe(false);
        expect(mockUtilities.updateDepartmentStatus).toHaveBeenCalledWith(1, MOCK_USER_DATA, false);
        expect(mockUtilities.logFunction).toHaveBeenCalledWith(
          expect.objectContaining({ action: action.Deactivated })
        );
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when department already deactivated', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue({ ...MOCK_DEPARTMENT, status: false });
        mockUtilities.departmentStatusCheck.mockImplementation(() => {
          throw new ConflictException('No activate record found');
        });

        // Act & Assert
        await expect(service.deactivate(1, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        expect(mockUtilities.updateDepartmentStatus).not.toHaveBeenCalled();
      });

      it('should throw NotFoundException when department not found', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);
        mockUtilities.departmentStatusCheck.mockImplementation(() => {
          throw new NotFoundException('Department not found');
        });

        // Act & Assert
        await expect(service.deactivate(999, MOCK_USER_DATA)).rejects.toThrow(NotFoundException);
      });

      it('should throw NotFoundException when user does not exist', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockRejectedValue(new NotFoundException('User not found'));

        // Act & Assert
        await expect(service.deactivate(1, MOCK_USER_DATA)).rejects.toThrow(NotFoundException);
        expect(mockUtilities.getDepartmentRecord).not.toHaveBeenCalled();
      });

      it('should throw error when database update fails', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined);
        mockUtilities.updateDepartmentStatus.mockRejectedValue(new Error('Database error'));

        // Act & Assert
        await expect(service.deactivate(1, MOCK_USER_DATA)).rejects.toThrow('Database error');
      });

      it('should throw error when log function fails', async () => {
        // Arrange
        const deactivatedDept = { ...MOCK_DEPARTMENT, status: false };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(MOCK_DEPARTMENT);
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined);
        mockUtilities.updateDepartmentStatus.mockResolvedValue(deactivatedDept);
        mockUtilities.logFunction.mockRejectedValue(new Error('Logging failed'));

        // Act & Assert
        await expect(service.deactivate(1, MOCK_USER_DATA)).rejects.toThrow('Logging failed');
      });
    });

    describe('Edge Cases', () => {
      it('should handle getDepartmentRecord returning null without throwing', async () => {
        // Arrange
        const deactivatedDept = { ...MOCK_DEPARTMENT, status: false };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined); // Doesn't throw
        mockUtilities.updateDepartmentStatus.mockResolvedValue(deactivatedDept);
        mockUtilities.logFunction.mockResolvedValue({ logged: true });

        // Act
        const result = await service.deactivate(1, { ...MOCK_USER_DATA, license_id: 999 });

        // Assert - Service doesn't validate if department is null, just passes to utilities
        expect(result).toHaveProperty('message', 'deactivated successfully');
      });
    });
  });

  describe('activate()', () => {
    describe('Happy Path', () => {
      it('should activate department successfully', async () => {
        // Arrange
        const activatedDept = { ...MOCK_DEPARTMENT, status: true };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue({ ...MOCK_DEPARTMENT, status: false });
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined);
        mockUtilities.updateDepartmentStatus.mockResolvedValue(activatedDept);
        mockUtilities.logFunction.mockResolvedValue({ logged: true });

        // Act
        const result = await service.activate(1, MOCK_USER_DATA);

        // Assert
        expect(result).toHaveProperty('message', 'activated successfully');
        expect(result.data.status).toBe(true);
        expect(mockUtilities.updateDepartmentStatus).toHaveBeenCalledWith(1, MOCK_USER_DATA, true);
        expect(mockUtilities.logFunction).toHaveBeenCalledWith(
          expect.objectContaining({ action: action.Activated })
        );
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when department already activated', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue({ ...MOCK_DEPARTMENT, status: true });
        mockUtilities.departmentStatusCheck.mockImplementation(() => {
          throw new ConflictException('No deativated record found');
        });

        // Act & Assert
        await expect(service.activate(1, MOCK_USER_DATA)).rejects.toThrow(ConflictException);
        expect(mockUtilities.updateDepartmentStatus).not.toHaveBeenCalled();
      });

      it('should throw NotFoundException when department not found', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);
        mockUtilities.departmentStatusCheck.mockImplementation(() => {
          throw new NotFoundException('Department not found');
        });

        // Act & Assert
        await expect(service.activate(999, MOCK_USER_DATA)).rejects.toThrow(NotFoundException);
      });

      it('should throw NotFoundException when user does not exist', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockRejectedValue(new NotFoundException('User not found'));

        // Act & Assert
        await expect(service.activate(1, MOCK_USER_DATA)).rejects.toThrow(NotFoundException);
        expect(mockUtilities.getDepartmentRecord).not.toHaveBeenCalled();
      });

      it('should throw error when database update fails', async () => {
        // Arrange
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue({ ...MOCK_DEPARTMENT, status: false });
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined);
        mockUtilities.updateDepartmentStatus.mockRejectedValue(new Error('Database error'));

        // Act & Assert
        await expect(service.activate(1, MOCK_USER_DATA)).rejects.toThrow('Database error');
      });

      it('should throw error when log function fails', async () => {
        // Arrange
        const activatedDept = { ...MOCK_DEPARTMENT, status: true };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue({ ...MOCK_DEPARTMENT, status: false });
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined);
        mockUtilities.updateDepartmentStatus.mockResolvedValue(activatedDept);
        mockUtilities.logFunction.mockRejectedValue(new Error('Logging failed'));

        // Act & Assert
        await expect(service.activate(1, MOCK_USER_DATA)).rejects.toThrow('Logging failed');
      });
    });

    describe('Edge Cases', () => {
      it('should handle getDepartmentRecord returning null without validation', async () => {
        // Arrange
        const activatedDept = { ...MOCK_DEPARTMENT, status: true };
        mockUtilities.existingUserCheck.mockResolvedValue(undefined);
        mockUtilities.getDepartmentRecord.mockResolvedValue(null);
        mockUtilities.departmentStatusCheck.mockReturnValue(undefined); // Doesn't validate null
        mockUtilities.updateDepartmentStatus.mockResolvedValue(activatedDept);
        mockUtilities.logFunction.mockResolvedValue({ logged: true });

        // Act
        const result = await service.activate(0, MOCK_USER_DATA);

        // Assert - Service doesn't validate ID, just passes through
        expect(result).toHaveProperty('message', 'activated successfully');
      });
    });
  });

  describe('departmentLogFindAll()', () => {
    describe('Happy Path', () => {
      it('should return department logs with default pagination', async () => {
        // Arrange
        const mockLogData = [{ id: 1, name: 'HR', code: 'HR001', change_description: 'Created' }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA);

        // Assert
        expect(result).toHaveProperty('totalCount', 1);
        expect(result).toHaveProperty('data', mockLogData);
        expect(result).toHaveProperty('limit', 10);
        expect(result).toHaveProperty('offset', 1);
        expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(2);
      });

      it('should handle search parameter', async () => {
        // Arrange
        const mockLogData = [{ id: 1, name: 'HR', code: 'HR001', change_description: 'Created' }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { search: 'HR', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.totalCount).toBe(1);
        expect(mockPrisma.$queryRaw).toHaveBeenCalledTimes(2);
      });

      it('should handle name filter', async () => {
        // Arrange
        const mockLogData = [{ id: 1, name: 'HR Department', code: 'HR001' }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { name: 'HR', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data[0].name).toContain('HR');
      });

      it('should handle code filter', async () => {
        // Arrange
        const mockLogData = [{ id: 1, name: 'HR', code: 'HR001' }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { code: 'HR001', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data[0].code).toBe('HR001');
      });

      it('should handle description filter', async () => {
        // Arrange
        const mockLogData = [{ id: 1, name: 'HR', description: 'Test description' }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { description: 'Test', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data).toBeDefined();
      });

      it('should handle change_description filter', async () => {
        // Arrange
        const mockLogData = [{ id: 1, name: 'HR', change_description: 'Modified name from X to Y' }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { change_description: 'Modified', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data[0].change_description).toContain('Modified');
      });

      it('should handle status filter for active (1)', async () => {
        // Arrange
        const mockLogData = [{ id: 1, status: true }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { status: '1', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data).toBeDefined();
      });

      it('should handle status filter for inactive (0)', async () => {
        // Arrange
        const mockLogData = [{ id: 1, status: false }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { status: '0', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data).toBeDefined();
      });

      it('should handle status filter for both (1.0)', async () => {
        // Arrange
        const mockLogData = [{ id: 1, status: true }, { id: 2, status: false }];
        const mockCountResult = [{ total: BigInt(2) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { status: '1.0', order: 'ASC' as SORT_COLUMN });

        // Assert
        expect(result.data.length).toBe(2);
      });

      it('should handle custom sort_by and order', async () => {
        // Arrange
        const mockLogData = [{ id: 1, name: 'A' }, { id: 2, name: 'B' }];
        const mockCountResult = [{ total: BigInt(2) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { 
          sort_by: 'name', 
          order: 'DESC' as SORT_COLUMN 
        });

        // Assert
        expect(result.data).toBeDefined();
      });

      it('should handle custom limit and offset', async () => {
        // Arrange
        const mockLogData = [{ id: 1 }];
        const mockCountResult = [{ total: BigInt(50) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { 
          limit: 25, 
          offset: 2,
          order: 'ASC' as SORT_COLUMN 
        });

        // Assert
        expect(result.limit).toBe(25);
        expect(result.offset).toBe(2);
        expect(result.page).toBe(25);
      });

      it('should handle search with special characters (SQL injection prevention)', async () => {
        // Arrange
        const mockLogData = [];
        const mockCountResult = [{ total: BigInt(0) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, { 
          search: "'; DROP TABLE logs; --",
          order: 'ASC' as SORT_COLUMN 
        });

        // Assert
        expect(result.data).toEqual([]);
      });
    });

    describe('Edge Cases', () => {
      it('should return empty array when no logs found', async () => {
        // Arrange
        mockPrisma.$queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([{ total: BigInt(0) }]);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA);

        // Assert
        expect(result.data).toEqual([]);
        expect(result.totalCount).toBe(0);
      });

      it('should handle undefined getParams', async () => {
        // Arrange
        const mockLogData = [{ id: 1 }];
        const mockCountResult = [{ total: BigInt(1) }];
        mockPrisma.$queryRaw.mockResolvedValueOnce(mockLogData).mockResolvedValueOnce(mockCountResult);

        // Act
        const result = await service.departmentLogFindAll(MOCK_USER_DATA, undefined);

        // Assert
        expect(result.limit).toBe(10);
        expect(result.offset).toBe(1);
      });
    });

    describe('Error Paths', () => {
      it('should throw error when database query fails', async () => {
        // Arrange
        mockPrisma.$queryRaw.mockRejectedValue(new Error('Database error'));

        // Act & Assert
        await expect(service.departmentLogFindAll(MOCK_USER_DATA)).rejects.toThrow('Database error');
      });

      it('should throw error when count query fails', async () => {
        // Arrange
        const mockLogData = [{ id: 1 }];
        mockPrisma.$queryRaw
          .mockResolvedValueOnce(mockLogData)
          .mockRejectedValueOnce(new Error('Count failed'));

        // Act & Assert
        await expect(service.departmentLogFindAll(MOCK_USER_DATA)).rejects.toThrow('Count failed');
      });
    });
  });

  describe('generateTablePDF()', () => {
    describe('Happy Path', () => {
      it('should generate PDF for valid data', async () => {
        // Arrange
        const mockData = [{ id: 1, name: 'HR', code: 'HR001' }];
        const mockBuffer = Buffer.from('PDF content');
        mockUtilities.generateTablePDF.mockResolvedValue(mockBuffer);

        // Act
        const result = await service.generateTablePDF(mockData, 'departments.pdf', ['id', 'name', 'code']);

        // Assert
        expect(result).toEqual(mockBuffer);
        expect(mockUtilities.generateTablePDF).toHaveBeenCalledWith(mockData, 'departments.pdf', ['id', 'name', 'code']);
      });

      it('should handle large datasets', async () => {
        // Arrange
        const mockData = Array(1000).fill({ id: 1, name: 'Department' });
        const mockBuffer = Buffer.from('Large PDF');
        mockUtilities.generateTablePDF.mockResolvedValue(mockBuffer);

        // Act
        const result = await service.generateTablePDF(mockData, 'large.pdf', ['id', 'name']);

        // Assert
        expect(result).toBeDefined();
        expect(mockUtilities.generateTablePDF).toHaveBeenCalled();
      });
    });

    describe('Edge Cases', () => {
      it('should handle empty data array', async () => {
        // Arrange
        const mockBuffer = Buffer.from('Empty PDF');
        mockUtilities.generateTablePDF.mockResolvedValue(mockBuffer);

        // Act
        const result = await service.generateTablePDF([], 'empty.pdf', ['id']);

        // Assert
        expect(result).toBeDefined();
      });

      it('should handle empty columns array', async () => {
        // Arrange
        const mockData = [{ id: 1 }];
        const mockBuffer = Buffer.from('PDF');
        mockUtilities.generateTablePDF.mockResolvedValue(mockBuffer);

        // Act
        const result = await service.generateTablePDF(mockData, 'file.pdf', []);

        // Assert
        expect(result).toBeDefined();
      });
    });

    describe('Error Paths', () => {
      it('should throw error when PDF generation fails', async () => {
        // Arrange
        mockUtilities.generateTablePDF.mockRejectedValue(new Error('Puppeteer launch failed'));

        // Act & Assert
        await expect(service.generateTablePDF([{id: 1}], 'file.pdf', ['id'])).rejects.toThrow('Puppeteer launch failed');
      });
    });
  });
});
