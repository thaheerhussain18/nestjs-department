
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { departmentCreateTests } from './department-create-cases';
import {generate} from '../helpers/department-test-helper';
import { caseType } from '../utility-interfaces';
import { intiFun } from '../../utils/test-module-app-init';
import { CreateDepartmentTest } from '../helpers/department-test-helper';
import { RESPONSE_CODES } from '../../../src/utils/constants/regex';


const cases = departmentCreateTests();


describe('Department Create E2E - Comprehensive Test Suite', () => {
    let app: INestApplication;

    beforeAll(async () => {
        app = await intiFun();
    });

    describe('✓ Happy Path Tests', () => {
        const happyPathCases = cases.filter(c => c.expected === 201);
        
        it.each(happyPathCases)('should create department: %s', async (testcase: caseType) => {
            const dto = typeof testcase.dataCreate === 'function' ? await testcase.dataCreate(app) : testcase.dataCreate;
            const res = await CreateDepartmentTest(app, dto);
            
            expect(res.status).toBe(RESPONSE_CODES.CREATED);
            expect(res.body).toBeDefined();
            expect(res.body.id).toBeDefined();
            expect(res.body.name).toBe(dto.name);
            expect(res.body.code).toBe(dto.code);
            expect(res.body.description).toBe(dto.description);
            expect(res.body.status).toBe(true);
        });
    });

    describe('✗ Validation Error Tests (400 Bad Request)', () => {
        const validationCases = cases.filter(c => c.expected === 400);
        
        it.each(validationCases)('should reject invalid data: %s', async (testcase: caseType) => {
            const dto = typeof testcase.dataCreate === 'function' ? await testcase.dataCreate(app) : testcase.dataCreate;
            const res = await CreateDepartmentTest(app, dto);
            
            expect(res.status).toBe(400);
            expect(res.body.message).toBeDefined();
            expect(Array.isArray(res.body.message) || typeof res.body.message === 'string').toBe(true);
        });
    });

    describe('✗ Conflict Error Tests (409 Conflict)', () => {
        const conflictCases = cases.filter(c => c.expected === 409);
        
        it.each(conflictCases)('should reject duplicate: %s', async (testcase: caseType) => {
            const dto = typeof testcase.dataCreate === 'function' ? await testcase.dataCreate(app) : testcase.dataCreate;
            const res = await CreateDepartmentTest(app, dto);
            
            expect(res.status).toBe(409);
            expect(res.body.message).toBeDefined();
            expect(res.body.message).toMatch(/already exists|duplicate/i);
        });
    });

    describe('Complete Test Suite (All 50 Cases)', () => {
        it.each(cases)('%s', async (testcase: caseType) => {
            const dto = typeof testcase.dataCreate === 'function' ? await testcase.dataCreate(app) : testcase.dataCreate;
            const res = await CreateDepartmentTest(app, dto);
            
            // Status code assertion
            expect(res.status).toBe(testcase.expected);
            
            // Additional assertions based on expected status
            if (testcase.expected === 201) {
                expect(res.body).toBeDefined();
                expect(res.body.id).toBeDefined();
                expect(res.body.name).toBe(dto.name);
                expect(res.body.code).toBe(dto.code);
                expect(res.body.description).toBe(dto.description);
                expect(res.body.status).toBe(true);
            } else if (testcase.expected === 400) {
                expect(res.body.message).toBeDefined();
            } else if (testcase.expected === 409) {
                expect(res.body.message).toBeDefined();
                expect(res.body.message).toMatch(/already exists|duplicate/i);
            }
        });
    });

    afterAll(async () => {
        await app.close();
    });
});
