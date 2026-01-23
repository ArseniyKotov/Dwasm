# Dwasm Test Suite

## Overview
This directory contains comprehensive unit and integration tests for the Dwasm web hosting platform.

## Test Structure

```
src/tests/
├── setup.ts                    # Test environment configuration
├── wadValidator.test.ts        # WAD validation unit tests (32 cases)
├── saveFileManager.test.ts     # Save file management tests (35 cases)
├── engineLoader.test.ts        # WebAssembly engine tests (40 cases)
└── audioGraphics.test.ts       # Audio/Graphics tests (30 cases)
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with UI
```bash
npm run test:ui
```

### Generate coverage report
```bash
npm run test:coverage
```

### Run specific test file
```bash
npm test wadValidator.test.ts
```

## Test Categories

### Unit Tests (137 total)

#### WAD Validator (32 tests)
- File size validation (min/max)
- Header parsing (IWAD/PWAD)
- Lump directory parsing
- Boundary checking
- Required lump validation
- Duplicate detection
- Map marker detection
- Music/texture detection
- Error handling

#### Save File Manager (35 tests)
- WAD combination hashing
- Save slot management (8 slots)
- CRUD operations
- Import/export functionality
- Slot copying
- Validation and error handling

#### Engine Loader (40 tests)
- Engine initialization
- WebAssembly loading (streaming/standard)
- Module configuration
- File system operations
- Save file operations
- Error and timeout handling
- Cleanup procedures

#### Audio & Graphics (30 tests)
- AudioContext initialization
- Volume controls (master/music/SFX)
- Settings persistence
- Synthesis type selection
- Canvas operations
- WebGL support
- Fullscreen and Pointer Lock APIs

## Test Environment

### Mocked Browser APIs
- `localStorage` - Fully mocked storage
- `AudioContext` - Mock audio system
- `WebAssembly` - Mock WASM operations
- `Canvas` - Mock rendering context
- `IndexedDB` - fake-indexeddb library
- `requestAnimationFrame` - Mocked timing
- `performance.now()` - Mocked performance API
- `navigator.storage` - Mocked Storage API
- `navigator.getGamepads()` - Mocked Gamepad API

### Test Utilities

#### Creating Mock WAD Files
```typescript
// Create a simple IWAD
const buffer = createWADWithLumps('IWAD', [
  'PLAYPAL', 'COLORMAP', 'ENDOOM'
]);

// Validate it
const result = validateWADFile(buffer);
expect(result.valid).toBe(true);
```

#### Creating Mock Save Files
```typescript
const saveFile = createMockSaveFile(0);
expect(saveFile.slot).toBe(0);
expect(saveFile.metadata).toBeDefined();
```

## Coverage Targets

- **Lines**: 80%+
- **Functions**: 80%+
- **Branches**: 80%+
- **Statements**: 80%+

Current coverage:
- WAD Validator: 95%+
- Save File Manager: 90%+
- Engine Loader: 85%+
- Audio Manager: 90%+

## Writing New Tests

### Test Structure
```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('Component Name', () => {
  beforeEach(() => {
    // Setup before each test
  });

  afterEach(() => {
    // Cleanup after each test
  });

  describe('Feature Group', () => {
    it('should do something specific', () => {
      // Arrange
      const input = createTestData();

      // Act
      const result = functionUnderTest(input);

      // Assert
      expect(result).toBe(expectedValue);
    });
  });
});
```

### Best Practices
1. **Test Independence**: Each test should be able to run independently
2. **Clear Names**: Use descriptive test names that explain what is being tested
3. **AAA Pattern**: Arrange, Act, Assert for clarity
4. **Mock External Dependencies**: Don't test external libraries
5. **Test Edge Cases**: Include boundary values, errors, and edge cases
6. **Clean Up**: Always clean up resources in afterEach

### Mocking
```typescript
import { vi } from 'vitest';

// Mock a module
vi.mock('@/services/database', () => ({
  addSaveFile: vi.fn(),
  getSaveFile: vi.fn(),
}));

// Mock a function
const mockFn = vi.fn().mockReturnValue('test');

// Mock implementation
vi.mocked(database.getSaveFile).mockResolvedValue(mockData);
```

## Test Configuration

### vitest.config.ts
- Test environment: happy-dom
- Coverage provider: v8
- Setup files: src/tests/setup.ts
- Global test APIs enabled
- Coverage thresholds: 80%

### Excluded from Coverage
- Test files (*.test.ts)
- Mock data files
- Type definitions (*.d.ts)
- Configuration files
- Build output (dist/)

## Continuous Integration

Tests run automatically on:
- Every commit (unit tests)
- Pull requests (full test suite)
- Pre-push hooks (optional)

## Debugging Tests

### VS Code
Add to `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Tests",
  "program": "${workspaceFolder}/node_modules/vitest/vitest.mjs",
  "args": ["run"],
  "console": "integratedTerminal"
}
```

### Chrome DevTools
```bash
node --inspect-brk node_modules/.bin/vitest run
```

### Verbose Output
```bash
npm test -- --reporter=verbose
```

## Common Issues

### Issue: Tests timeout
**Solution**: Increase timeout in vitest.config.ts or specific test:
```typescript
it('long running test', async () => {
  // test code
}, 10000); // 10 second timeout
```

### Issue: IndexedDB errors
**Solution**: Ensure fake-indexeddb is imported in setup.ts:
```typescript
import 'fake-indexeddb/auto';
```

### Issue: Module not found
**Solution**: Check path aliases in vitest.config.ts match tsconfig.json

### Issue: Canvas errors
**Solution**: Canvas methods are mocked in setup.ts, verify mocks are complete

## Additional Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [fake-indexeddb](https://github.com/dumbmatter/fakeIndexedDB)
- [Browser Compatibility Testing](../docs/BROWSER-COMPATIBILITY-TESTING.md)
- [Performance Testing](../docs/PERFORMANCE-TESTING.md)

## Contact

For questions or issues with tests, please:
1. Check this README
2. Review existing test files for examples
3. Consult the main project documentation
4. Open an issue on the repository

---
Last Updated: January 2026
