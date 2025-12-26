/**
 * PrismaService Unit Tests - Gold Standard
 * 
 * ✅ Tests database service configuration
 * ✅ Validates environment variable requirements
 * ✅ Tests error handling for missing DATABASE_URL
 * ✅ Proper test isolation with beforeEach/afterEach
 */

import { PrismaService } from './prismaservice';

describe('PrismaService - Unit Tests', () => {
  let originalEnv: string | undefined;

  beforeEach(() => {
    // Save original DATABASE_URL
    originalEnv = process.env.DATABASE_URL;
  });

  afterEach(() => {
    // Restore original DATABASE_URL
    if (originalEnv !== undefined) {
      process.env.DATABASE_URL = originalEnv;
    } else {
      delete process.env.DATABASE_URL;
    }
  });

  describe('constructor', () => {
    describe('Error Paths', () => {
      it('should throw error when DATABASE_URL is not set', () => {
        // Arrange - Remove DATABASE_URL
        delete process.env.DATABASE_URL;

        // Act & Assert
        expect(() => new PrismaService()).toThrow('DATABASE_URL is not set in environment variables.');
      });

      it('should throw error when DATABASE_URL is empty string (falsy but defined)', () => {
        // Arrange - Set DATABASE_URL to empty string
        process.env.DATABASE_URL = '';

        // Act & Assert
        expect(() => new PrismaService()).toThrow('DATABASE_URL is not set in environment variables.');
      });
    });
  });
});
