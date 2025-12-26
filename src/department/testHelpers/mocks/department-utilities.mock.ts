/**
 * Mock implementation of DepartmentServiceRelatedFunctions
 * Following best practices - manual mocks, not spies
 */

export const createMockDepartmentServiceRelatedFunctions = () => ({
  validateCreateData: jest.fn(),
  validateUpdateData: jest.fn(),
  existingUserCheck: jest.fn(),
  nameAndCodeCheckExits: jest.fn(),
  nameAndCodeCheckExitsUpdate: jest.fn(),
  getDepartmentRecord: jest.fn(),
  departmentStatusCheck: jest.fn(),
  updateDepartmentStatus: jest.fn(),
  logFunction: jest.fn(),
  getExistingChangesDescription: jest.fn(),
  generateTablePDF: jest.fn(),
});

export type MockDepartmentServiceRelatedFunctions = ReturnType<
  typeof createMockDepartmentServiceRelatedFunctions
>;
