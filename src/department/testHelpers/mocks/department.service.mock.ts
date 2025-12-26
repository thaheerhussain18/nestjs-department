/**
 * Mock implementation of DepartmentService
 * Used for controller unit tests
 */

export const createMockDepartmentService = () => ({
  create: jest.fn(),
  update: jest.fn(),
  getDepartmentByID: jest.fn(),
  departmentFindAll: jest.fn(),
  departmentLogFindAll: jest.fn(),
  deactivate: jest.fn(),
  activate: jest.fn(),
  generateTablePDF: jest.fn(),
});

export type MockDepartmentService = ReturnType<typeof createMockDepartmentService>;
