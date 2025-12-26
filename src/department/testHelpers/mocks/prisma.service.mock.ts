

export const createMockPrismaService = () => ({
  m_master_department: {
    create: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  m_master_department_log: {
    create: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  user_information: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
  },
  user_credentials: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
  },
  $queryRaw: jest.fn(),
  $queryRawUnsafe: jest.fn(),
  $connect: jest.fn(),
  $disconnect: jest.fn(),
});

export type MockPrismaService = ReturnType<typeof createMockPrismaService>;
