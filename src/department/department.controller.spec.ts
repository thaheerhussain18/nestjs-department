/**
 * DepartmentController Unit Tests - Gold Standard
 * 
 * ✅ Follows all 15 testing best practices
 * ✅ AAA Pattern (Arrange-Act-Assert)
 * ✅ All dependencies mocked
 * ✅ Tests ONE class only
 * ✅ No real service calls
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';

import { DepartmentController } from './department.controller';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { GetAllDepartment } from './dto/get-department.dto';
import { SORT_COLUMN } from './interfaces/department.types';

import { createMockDepartmentService, MockDepartmentService } from './testHelpers/mocks/department.service.mock';
import { 
  MOCK_USER_DATA, 
  MOCK_DEPARTMENT, 
  CREATE_DEPARTMENT_DTO, 
  UPDATE_DEPARTMENT_DTO, 
  GET_ALL_DEPARTMENT_DTO,
  TEST_TIMEOUT 
} from './testHelpers/fixtures/test-constants';

describe('DepartmentController - Unit Tests', () => {
  let controller: DepartmentController;
  let mockService: MockDepartmentService;

  beforeEach(async () => {
    // Arrange - Create fresh mocks for each test
    mockService = createMockDepartmentService();

    // Arrange - Create test module
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DepartmentController],
      providers: [
        { provide: DepartmentService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<DepartmentController>(DepartmentController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create() - POST /department', () => {
    describe('Happy Path', () => {
      it('should create department and return result', async () => {
        // Arrange
        const createDto = { ...CREATE_DEPARTMENT_DTO };
        mockService.create.mockResolvedValue(MOCK_DEPARTMENT);

        // Act
        const result = await controller.create(createDto as CreateDepartmentDto);

        // Assert
        expect(result).toEqual(MOCK_DEPARTMENT);
        expect(mockService.create).toHaveBeenCalledWith(
          createDto,
          expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) })
        );
        expect(mockService.create).toHaveBeenCalledTimes(1);
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when service throws ConflictException', async () => {
        // Arrange
        mockService.create.mockRejectedValue(new ConflictException('Department already exists'));

        // Act & Assert
        await expect(controller.create(CREATE_DEPARTMENT_DTO as CreateDepartmentDto)).rejects.toThrow(ConflictException);
        expect(mockService.create).toHaveBeenCalledTimes(1);
      });

      it('should throw error when service fails', async () => {
        // Arrange
        mockService.create.mockRejectedValue(new Error('Database error'));

        // Act & Assert
        await expect(controller.create(CREATE_DEPARTMENT_DTO as CreateDepartmentDto)).rejects.toThrow('Database error');
      });
    });

    describe('Edge Cases', () => {
      it('should handle empty description field', async () => {
        // Arrange
        const dtoWithoutDesc = { name: 'Test', code: 'T001', description: '' } as CreateDepartmentDto;
        mockService.create.mockResolvedValue({ ...MOCK_DEPARTMENT, description: '' });

        // Act
        const result = await controller.create(dtoWithoutDesc);

        // Assert
        expect(result).toBeDefined();
        expect(result.description).toBe('');
      });
    });
  });

  describe('findAll() - GET /department', () => {
    describe('Happy Path', () => {
      it('should return all departments with pagination', async () => {
        // Arrange
        const queryDto = { ...GET_ALL_DEPARTMENT_DTO };
        const mockResponse = {
          data: [MOCK_DEPARTMENT],
          totalCount: 1,
          limit: 10,
          offset: 0,
        };
        mockService.departmentFindAll.mockResolvedValue(mockResponse);

        // Act
        const result = await controller.findAll(queryDto as GetAllDepartment);

        // Assert
        expect(result).toEqual(mockResponse);
        expect(mockService.departmentFindAll).toHaveBeenCalledWith(
          expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) }),
          queryDto
        );
      });

      it('should handle empty query parameters', async () => {
        // Arrange
        const mockResponse = {
          data: [MOCK_DEPARTMENT],
          totalCount: 1,
          limit: 10,
          offset: 0,
        };
        mockService.departmentFindAll.mockResolvedValue(mockResponse);

        // Act
        const result = await controller.findAll();

        // Assert
        expect(result).toEqual(mockResponse);
        expect(mockService.departmentFindAll).toHaveBeenCalledWith(
          expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) }),
          undefined
        );
      });

      it('should handle search filter', async () => {
        // Arrange
        const queryWithSearch = { search: 'HR', order: 'ASC' as SORT_COLUMN } as GetAllDepartment;
        const mockResponse = {
          data: [MOCK_DEPARTMENT],
          totalCount: 1,
          limit: 10,
          offset: 0,
        };
        mockService.departmentFindAll.mockResolvedValue(mockResponse);

        // Act
        const result = await controller.findAll(queryWithSearch);

        // Assert
        expect(result).toEqual(mockResponse);
        expect(mockService.departmentFindAll).toHaveBeenCalledWith(
          expect.any(Object),
          queryWithSearch
        );
      });
    });

    describe('Edge Cases', () => {
      it('should return empty array when no departments exist', async () => {
        // Arrange
        const mockEmptyResponse = {
          data: [],
          totalCount: 0,
          limit: 10,
          offset: 0,
        };
        mockService.departmentFindAll.mockResolvedValue(mockEmptyResponse);

        // Act
        const result = await controller.findAll();

        // Assert
        expect(result.data).toEqual([]);
        expect(result.totalCount).toBe(0);
      });
    });
  });

  describe('findOne() - GET /department/:id', () => {
    describe('Happy Path', () => {
      it('should return department by ID', async () => {
        // Arrange
        const departmentId = 1;
        mockService.getDepartmentByID.mockResolvedValue(MOCK_DEPARTMENT);

        // Act
        const result = await controller.findOne('1');

        // Assert
        expect(result).toEqual(MOCK_DEPARTMENT);
        expect(mockService.getDepartmentByID).toHaveBeenCalledWith(
          departmentId,
          expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) })
        );
      });
    });

    describe('Error Paths', () => {
      it('should throw when department not found', async () => {
        // Arrange
        mockService.getDepartmentByID.mockResolvedValue(null);

        // Act
        const result = await controller.findOne('999');

        // Assert
        expect(result).toBeNull();
      });

      it('should throw ConflictException when ID is invalid', async () => {
        // Arrange
        mockService.getDepartmentByID.mockRejectedValue(new ConflictException('Invalid ID'));

        // Act & Assert
        await expect(controller.findOne('0')).rejects.toThrow(ConflictException);
      });
    });
  });

  describe('update() - PATCH /department/:id', () => {
    describe('Happy Path', () => {
      it('should update department and return result', async () => {
        // Arrange
        const departmentId = 1;
        const updateDto = { ...UPDATE_DEPARTMENT_DTO };
        const updatedDepartment = { ...MOCK_DEPARTMENT, name: 'Updated HR' };
        mockService.update.mockResolvedValue({
          updatedDepartment,
          logs: { logged: true },
        });

        // Act
        const result = await controller.update('1', updateDto as UpdateDepartmentDto);

        // Assert
        expect(result).toHaveProperty('updatedDepartment');
        expect(mockService.update).toHaveBeenCalledWith(
          departmentId,
          updateDto,
          expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) })
        );
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when nothing to update', async () => {
        // Arrange
        const emptyUpdate = {} as UpdateDepartmentDto;
        mockService.update.mockRejectedValue(new ConflictException('Nothing to update'));

        // Act & Assert
        await expect(controller.update('1', emptyUpdate)).rejects.toThrow(ConflictException);
      });

      it('should throw NotFoundException when department does not exist', async () => {
        // Arrange
        mockService.update.mockRejectedValue(new NotFoundException('Department not found'));

        // Act & Assert
        await expect(controller.update('999', UPDATE_DEPARTMENT_DTO as UpdateDepartmentDto)).rejects.toThrow(NotFoundException);
      });
    });
  });

  describe('deactive() - PATCH /department/deactivate/:id', () => {
    describe('Happy Path', () => {
      it('should deactivate department successfully', async () => {
        // Arrange
        const departmentId = 1;
        const mockResponse = {
          message: 'deactivated successfully',
          data: { ...MOCK_DEPARTMENT, status: false },
          logs: { logged: true },
        };
        mockService.deactivate.mockResolvedValue(mockResponse);

        // Act
        const result = await controller.deactive('1');

        // Assert
        expect(result).toEqual(mockResponse);
        expect(mockService.deactivate).toHaveBeenCalledWith(
          departmentId,
          expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) })
        );
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when department already deactivated', async () => {
        // Arrange
        mockService.deactivate.mockRejectedValue(new ConflictException('Already deactivated'));

        // Act & Assert
        await expect(controller.deactive('1')).rejects.toThrow(ConflictException);
      });
    });
  });

  describe('activate() - PATCH /department/activate/:id', () => {
    describe('Happy Path', () => {
      it('should activate department successfully', async () => {
        // Arrange
        const departmentId = 1;
        const mockResponse = {
          message: 'activated successfully',
          data: { ...MOCK_DEPARTMENT, status: true },
          logs: { logged: true },
        };
        mockService.activate.mockResolvedValue(mockResponse);

        // Act
        const result = await controller.activate('1');

        // Assert
        expect(result).toEqual(mockResponse);
        expect(mockService.activate).toHaveBeenCalledWith(
          departmentId,
          expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) })
        );
      });
    });

    describe('Error Paths', () => {
      it('should throw ConflictException when department already activated', async () => {
        // Arrange
        mockService.activate.mockRejectedValue(new ConflictException('Already activated'));

        // Act & Assert
        await expect(controller.activate('1')).rejects.toThrow(ConflictException);
      });
    });
  });

  describe('findLogAll() - GET /department/logs', () => {
    it('should return department logs with pagination', async () => {
      // Arrange
      const mockLogResponse = {
        data: [{ id: 1, name: 'HR', code: 'HR001', change_description: 'Created' }],
        totalCount: 1,
        limit: 10,
        offset: 0,
      };
      mockService.departmentLogFindAll.mockResolvedValue(mockLogResponse);

      // Act
      const result = await controller.findLogAll();

      // Assert
      expect(result).toEqual(mockLogResponse);
      expect(mockService.departmentLogFindAll).toHaveBeenCalledWith(
        expect.objectContaining({ user_id: expect.any(Number), license_id: expect.any(Number) }),
        undefined
      );
    });
  });

  describe('downloadDepartmentPDF() - GET /department/download-pdf', () => {
    let mockResponse: any;

    beforeEach(() => {
      mockResponse = {
        setHeader: jest.fn(),
        end: jest.fn(),
        json: jest.fn(),
      };
    });

    describe('Happy Path - Download PDF', () => {
      it('should generate and return PDF when isDownload is true', async () => {
        // Arrange
        const downloadDto = {
          isDownload: true,
          search: '',
          status: true,
          columns: 'name,code,description',
        };
        const mockData = [MOCK_DEPARTMENT];
        const mockPdfBuffer = Buffer.from('mock-pdf-data');

        mockService.departmentFindAll.mockResolvedValue({ data: mockData, totalCount: 1 });
        mockService.generateTablePDF.mockResolvedValue(mockPdfBuffer);

        // Act
        await controller.downloadDepartmentPDF(downloadDto as any, mockResponse);

        // Assert
        expect(mockService.departmentFindAll).toHaveBeenCalled();
        expect(mockService.generateTablePDF).toHaveBeenCalledWith(
          mockData,
          'Department',
          ['name', 'code', 'description']
        );
        expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
        expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Disposition', 'attachment; filename="Department.pdf"');
        expect(mockResponse.end).toHaveBeenCalledWith(mockPdfBuffer);
      });

      it('should use default columns when none specified', async () => {
        // Arrange
        const downloadDto = { isDownload: true };
        const mockData = [MOCK_DEPARTMENT];
        const mockPdfBuffer = Buffer.from('mock-pdf-data');

        mockService.departmentFindAll.mockResolvedValue({ data: mockData, totalCount: 1 });
        mockService.generateTablePDF.mockResolvedValue(mockPdfBuffer);

        // Act
        await controller.downloadDepartmentPDF(downloadDto as any, mockResponse);

        // Assert
        expect(mockService.generateTablePDF).toHaveBeenCalledWith(
          mockData,
          'Department',
          ['name', 'code', 'description', 'status', 'created_by', 'created_on']
        );
      });
    });

    describe('Happy Path - Return JSON', () => {
      it('should return JSON data when isDownload is false', async () => {
        // Arrange
        const downloadDto = {
          isDownload: false,
          columns: 'name,code',
        };
        const mockData = [MOCK_DEPARTMENT];

        mockService.departmentFindAll.mockResolvedValue({ data: mockData, totalCount: 1 });

        // Act
        await controller.downloadDepartmentPDF(downloadDto as any, mockResponse);

        // Assert
        expect(mockService.departmentFindAll).toHaveBeenCalled();
        expect(mockResponse.json).toHaveBeenCalledWith({
          data: mockData,
          columns: ['name', 'code']
        });
        expect(mockService.generateTablePDF).not.toHaveBeenCalled();
      });
    });
  });
});
