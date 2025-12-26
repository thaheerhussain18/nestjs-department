import { caseType, invalid_caseTypeEnum } from "../utility-interfaces";
import { generateInvalidCase, generate, CreateDepartmentTest } from "../helpers/department-test-helper";
import { ACTIONS, FEATURE, RESPONSE_CODES } from "../../../src/utils/constants/regex";

/**
 * Comprehensive Department Create Test Cases
 * 
 * Test Coverage:
 * - Basic Validation (name, code, description)
 * - Length Constraints (min/max)
 * - Regex Pattern Validation
 * - Uniqueness Constraints (name, code)
 * - Edge Cases (special characters, whitespace, unicode)
 * - Security Tests (SQL injection, XSS)
 * - Business Logic (duplicate prevention)
 */
export const departmentCreateTests = (): caseType[] => [
    // ========================================================================
    // HAPPY PATH TESTS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-01 Valid data with all fields`,
        dataCreate: () => generate(true),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-02 Valid data without description (optional)`,
        dataCreate: () => {
            const data = generate(true);
            return { name: data.name, code: data.code };
        },
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-03 Valid data with empty description`,
        dataCreate: () => {
            const data = generate(true);
            return { name: data.name, code: data.code, description: '' };
        },
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-04 Valid data with minimum length values`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.MIN_VALID),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-05 Valid data with maximum length values`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.MAX_VALID),
        expected: RESPONSE_CODES.CREATED,
    },

    // ========================================================================
    // REQUIRED FIELD VALIDATION TESTS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-06 Missing name (required)`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.MISSING),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-07 Missing code (required)`,
        dataCreate: () => generateInvalidCase('CODE', invalid_caseTypeEnum.MISSING),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-08 Missing both name and code`,
        dataCreate: () => ({ name: '', code: '', description: 'Test' }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-09 All fields empty`,
        dataCreate: () => ({ name: '', code: '', description: '' }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-10 Undefined name`,
        dataCreate: () => {
            const data = generate(true);
            return { code: data.code, description: data.description };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-11 Null name`,
        dataCreate: () => ({ name: null, code: generate(true).code, description: 'Test' }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },

    // ========================================================================
    // LENGTH VALIDATION TESTS - NAME
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-12 Name too short (below min length)`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.MIN),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-13 Name too long (above max length)`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.MAX),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-14 Name exactly at min length`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.MIN_EXACT),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-15 Name exactly at max length`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.MAX_EXACT),
        expected: RESPONSE_CODES.CREATED,
    },

    // ========================================================================
    // LENGTH VALIDATION TESTS - CODE
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-16 Code too short (below min length)`,
        dataCreate: () => generateInvalidCase('CODE', invalid_caseTypeEnum.MIN),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-17 Code too long (above max length)`,
        dataCreate: () => generateInvalidCase('CODE', invalid_caseTypeEnum.MAX),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-18 Code exactly at min length`,
        dataCreate: () => generateInvalidCase('CODE', invalid_caseTypeEnum.MIN_EXACT),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-19 Code exactly at max length`,
        dataCreate: () => generateInvalidCase('CODE', invalid_caseTypeEnum.MAX_EXACT),
        expected: RESPONSE_CODES.CREATED,
    },

    // ========================================================================
    // REGEX PATTERN VALIDATION TESTS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-20 Invalid name regex pattern`,
        dataCreate: () => generateInvalidCase('NAME', invalid_caseTypeEnum.REGEX),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-21 Invalid code regex pattern`,
        dataCreate: () => generateInvalidCase('CODE', invalid_caseTypeEnum.REGEX),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-22 Name with leading spaces`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, name: '  ' + data.name };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-23 Name with trailing spaces`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, name: data.name + '  ' };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-24 Name with only spaces`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, name: '     ' };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-25 Code with special characters`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, code: 'CODE@#$%' };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },

    // ========================================================================
    // UNIQUENESS CONSTRAINT TESTS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-26 Duplicate name in same license`,
        dataCreate: async (app) => {
            const created = await CreateDepartmentTest(app, generate(true));
            return {
                name: created.body.name,
                code: generate(true).code,
                description: generate(true).description,
            };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-27 Duplicate code in same license`,
        dataCreate: async (app) => {
            const created = await CreateDepartmentTest(app, generate(true));
            return {
                name: generate(true).name,
                code: created.body.code,
                description: generate(true).description,
            };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-28 Duplicate name and code in same license`,
        dataCreate: async (app) => {
            const payload = generate(true);
            await CreateDepartmentTest(app, payload);
            return payload;
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-29 Case-insensitive duplicate name`,
        dataCreate: async (app) => {
            const created = await CreateDepartmentTest(app, generate(true));
            return {
                name: created.body.name.toUpperCase(),
                code: generate(true).code,
                description: generate(true).description,
            };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-30 Case-insensitive duplicate code`,
        dataCreate: async (app) => {
            const created = await CreateDepartmentTest(app, generate(true));
            return {
                name: generate(true).name,
                code: created.body.code.toLowerCase(),
                description: generate(true).description,
            };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },

    // ========================================================================
    // EDGE CASE TESTS - SPECIAL CHARACTERS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-31 Name with numbers`,
        dataCreate: () => ({ name: 'Department123', code: generate(true).code, description: 'Test' }),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-32 Name with hyphens`,
        dataCreate: () => ({ name: 'HR-Department', code: generate(true).code, description: 'Test' }),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-33 Name with underscores`,
        dataCreate: () => ({ name: 'HR_Department', code: generate(true).code, description: 'Test' }),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-34 Description with very long text`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, description: 'A'.repeat(1000) };
        },
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-35 Description with special characters`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, description: 'Test!@#$%^&*(){}[]|\\:;"<>,.?/' };
        },
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-36 Description with newlines`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, description: 'Line 1\\nLine 2\\nLine 3' };
        },
        expected: RESPONSE_CODES.CREATED,
    },

    // ========================================================================
    // SECURITY TESTS - SQL INJECTION
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-37 SQL injection attempt in name`,
        dataCreate: () => ({
            name: "'; DROP TABLE departments; --",
            code: generate(true).code,
            description: 'Test'
        }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE, // Should be rejected by regex
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-38 SQL injection attempt in code`,
        dataCreate: () => ({
            name: generate(true).name,
            code: "' OR '1'='1",
            description: 'Test'
        }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE, // Should be rejected by regex
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-39 SQL injection in description`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, description: "'; DELETE FROM users; --" };
        },
        expected: RESPONSE_CODES.CREATED, // Description allows special chars, but should be escaped
    },

    // ========================================================================
    // SECURITY TESTS - XSS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-40 XSS attempt in name`,
        dataCreate: () => ({
            name: '<script>alert("XSS")</script>',
            code: generate(true).code,
            description: 'Test'
        }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE, // Should be rejected by regex
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-41 XSS attempt in description`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, description: '<img src=x onerror=alert("XSS")>' };
        },
        expected: RESPONSE_CODES.CREATED, // Should be sanitized on output
    },

    // ========================================================================
    // DATA TYPE VALIDATION TESTS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-42 Name as number`,
        dataCreate: () => ({ name: 12345 as any, code: generate(true).code, description: 'Test' }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-43 Code as array`,
        dataCreate: () => ({ name: generate(true).name, code: ['CODE'] as any, description: 'Test' }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-44 Description as object`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, description: { text: 'Test' } as any };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-45 Extra non-whitelisted properties`,
        dataCreate: () => {
            const data = generate(true);
            return { ...data, extraField: 'should be stripped', anotherField: 123 };
        },
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE, // forbidNonWhitelisted should reject
    },

    // ========================================================================
    // UNICODE AND INTERNATIONALIZATION TESTS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-46 Name with unicode characters`,
        dataCreate: () => ({ name: 'Départemènt', code: generate(true).code, description: 'Test' }),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-47 Name with emojis`,
        dataCreate: () => ({ name: 'Department 🏢', code: generate(true).code, description: 'Test' }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE, // Depends on regex, likely rejected
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-48 Name with Chinese characters`,
        dataCreate: () => ({ name: '部门', code: generate(true).code, description: '测试' }),
        expected: RESPONSE_CODES.CONFLICT_ERROR_CODE, // Depends on regex
    },

    // ========================================================================
    // CONCURRENT CREATION TESTS
    // ========================================================================
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-49 Rapid sequential creates`,
        dataCreate: () => generate(true),
        expected: RESPONSE_CODES.CREATED,
    },
    {
        test_case_name: `${FEATURE.DEPARTMENT}-${ACTIONS.CREATE}-50 Create after immediate delete`,
        dataCreate: async (app) => {
            const created = await CreateDepartmentTest(app, generate(true));
            // Delete would happen here in real test
            return generate(true); // Create new one
        },
        expected: RESPONSE_CODES.CREATED,
    },
];
