
export const MOCK_USER_DATA = {
  user_id: 1,
  license_id: 1,
} as const;

export const MOCK_DEPARTMENT = {
  id: 1,
  name: 'HR Department',
  code: 'HR001',
  license_id: 1,
  description: 'Human Resources Department',
  status: true,
  created_by_id: 1,
  created_on: new Date('2025-01-01T00:00:00.000Z'),
  modified_on: null,
  modified_by_id: null,
} as const;

export const MOCK_USER_INFO = {
  id: 1,
  first_name: 'John',
  last_name: 'Doe',
  license_id: 1,
  credential_id: 1,
} as const;

export const MOCK_DEPARTMENT_WITH_RELATIONS = {
  ...MOCK_DEPARTMENT,
  created_by: {
    first_name: 'John',
    last_name: 'Doe',
  },
} as const;

export const MOCK_DEPARTMENT_LOG = {
  id: 1,
  name: 'HR Department',
  code: 'HR001',
  description: 'Human Resources Department',
  status: true,
  created_on: new Date('2025-01-01T00:00:00.000Z'),
  change_description: 'Department Created Successfully',
  action: 'Created' as const,
  department_id: 1,
  created_by_id: 1,
  license_id: 1,
} as const;

export const CREATE_DEPARTMENT_DTO = {
  name: 'HR Department',
  code: 'HR001',
  description: 'Human Resources Department',
} as const;

export const UPDATE_DEPARTMENT_DTO = {
  name: 'Updated HR',
  code: 'HR002',
  description: 'Updated Description',
} as const;

export const PAGINATION_PARAMS = {
  limit: 10,
  offset: 1,
  order: 'ASC' as const,
} as const;

export const GET_ALL_DEPARTMENT_DTO = {
  limit: 10,
  offset: 0,
  order: 'ASC' as const,
  search: '',
} as const;

export const MOCK_QUERY_RESULT = {
  totalCount: 10,
  data: [MOCK_DEPARTMENT],
  limit: 10,
  offset: 1,
  page: 0,
} as const;

export const TEST_TIMEOUT = 5000;
