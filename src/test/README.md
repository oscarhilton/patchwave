# Testing Suite Documentation

This directory contains the comprehensive testing suite for the Patchwave project, including unit tests, integration tests, end-to-end tests, performance tests, and accessibility tests.

## Test Structure

```
src/test/
├── setup.ts                    # Test setup and configuration
├── utils/
│   └── test-utils.tsx          # Test utilities and helpers
├── integration/
│   └── api.test.ts             # API integration tests
├── e2e/
│   ├── auth.spec.ts            # Authentication E2E tests
│   └── audio-editor.spec.ts    # Audio editor E2E tests
├── performance/
│   └── audio-performance.test.js # Performance tests with k6
├── accessibility/
│   └── accessibility.test.ts   # Accessibility tests
└── README.md                   # This file
```

## Test Types

### 1. Unit Tests (Vitest)

- **Location**: `src/**/*.test.{ts,tsx}`
- **Framework**: Vitest
- **Coverage**: >80% code coverage
- **Purpose**: Test individual functions, components, and classes

**Run unit tests:**

```bash
npm run test
npm run test:coverage
npm run test:ui
```

### 2. Integration Tests (Jest)

- **Location**: `src/test/integration/`
- **Framework**: Jest
- **Purpose**: Test API endpoints, database operations, and service integrations

**Run integration tests:**

```bash
npm run test:integration
```

### 3. End-to-End Tests (Playwright)

- **Location**: `src/test/e2e/`
- **Framework**: Playwright
- **Purpose**: Test complete user workflows and critical paths

**Run E2E tests:**

```bash
npm run test:e2e
npm run test:e2e:ui
```

### 4. Performance Tests (k6)

- **Location**: `src/test/performance/`
- **Framework**: k6
- **Purpose**: Test performance under load and measure latency

**Run performance tests:**

```bash
npm run test:performance
```

### 5. Accessibility Tests (Playwright + axe-core)

- **Location**: `src/test/accessibility/`
- **Framework**: Playwright + axe-core
- **Purpose**: Test WCAG 2.1 AA compliance and accessibility

**Run accessibility tests:**

```bash
npm run test:accessibility
```

## Test Configuration

### Vitest Configuration

- **File**: `vitest.config.ts`
- **Environment**: jsdom
- **Coverage**: v8 provider with 80% threshold
- **Setup**: `src/test/setup.ts`

### Playwright Configuration

- **File**: `playwright.config.ts`
- **Browsers**: Chrome, Firefox, Safari, Mobile Chrome, Mobile Safari
- **Base URL**: http://localhost:3000
- **Parallel**: true

### Jest Configuration

- **File**: `jest.config.js`
- **Environment**: jsdom
- **Setup**: `src/test/setup.ts`
- **Pattern**: `src/test/integration/**/*.test.{js,ts,jsx,tsx}`

## Test Utilities

### Test Utils (`src/test/utils/test-utils.tsx`)

- Custom render function with providers
- Mock data generators
- Test helpers and utilities
- Performance measurement helpers

### Mock Data Generators

```typescript
import {
  generateUser,
  generateProject,
  generateAudioNode,
} from "@/test/utils/test-utils";

const user = generateUser({ name: "Test User" });
const project = generateProject({ name: "Test Project" });
const node = generateAudioNode({ type: "oscillator" });
```

## Writing Tests

### Unit Test Example

```typescript
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button Component', () => {
  it('should render with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should handle click events', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    screen.getByText('Click me').click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Integration Test Example

```typescript
import { describe, it, expect } from "@jest/globals";
import { createMocks } from "node-mocks-http";

describe("API Integration", () => {
  it("should create a project", async () => {
    const { req, res } = createMocks({
      method: "POST",
      body: { name: "Test Project" },
    });

    const { POST } = await import("@/app/api/projects/route");
    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.project).toBeDefined();
  });
});
```

### E2E Test Example

```typescript
import { test, expect } from "@playwright/test";

test("should create a new project", async ({ page }) => {
  await page.goto("/dashboard");
  await page.click("text=New Project");
  await expect(page).toHaveURL("/editor");
  await expect(page.locator('[data-testid="flow-editor"]')).toBeVisible();
});
```

## Test Data Management

### Mock Services

- **Database**: Prisma with in-memory database
- **Authentication**: Mock sessions and tokens
- **WebSocket**: Mock WebSocket connections
- **Audio**: Mock Web Audio API

### Test Fixtures

- User accounts with different roles
- Sample audio projects
- Mock API responses
- Test file uploads

## Performance Testing

### Metrics Tracked

- **Audio Latency**: <100ms for audio operations
- **Collaboration Sync**: <100ms for sync operations
- **HTTP Response**: <200ms for API calls
- **Memory Usage**: Monitor for leaks
- **Concurrent Users**: Test with 50+ users

### Load Testing Scenarios

- User registration and authentication
- Audio project creation and editing
- Real-time collaboration
- File upload and download
- Database operations

## Accessibility Testing

### WCAG 2.1 AA Compliance

- **Color Contrast**: Minimum 4.5:1 ratio
- **Keyboard Navigation**: All functionality accessible via keyboard
- **Screen Reader**: Proper ARIA labels and roles
- **Focus Management**: Clear focus indicators
- **Form Validation**: Accessible error messages

### Test Coverage

- All pages and components
- Form interactions
- Navigation flows
- Error states
- Loading states
- Mobile responsiveness

## CI/CD Integration

### GitHub Actions

- **Unit Tests**: Run on every push/PR
- **Integration Tests**: Run with test database
- **E2E Tests**: Run with built application
- **Performance Tests**: Run with k6
- **Accessibility Tests**: Run with axe-core

### Test Reports

- **Coverage**: HTML and LCOV reports
- **E2E**: Playwright HTML report
- **Performance**: k6 JSON and HTML reports
- **Accessibility**: axe-core violation reports

## Debugging Tests

### Unit Tests

```bash
# Run specific test file
npm run test src/lib/audio/__tests__/AudioEngine.test.ts

# Run with debug output
npm run test -- --reporter=verbose

# Run in watch mode
npm run test:watch
```

### E2E Tests

```bash
# Run with UI
npm run test:e2e:ui

# Run specific test
npx playwright test auth.spec.ts

# Debug mode
npx playwright test --debug
```

### Performance Tests

```bash
# Run with custom options
k6 run --vus 10 --duration 30s src/test/performance/audio-performance.test.js

# Run with custom thresholds
k6 run --threshold http_req_duration=p(95)<100 src/test/performance/audio-performance.test.js
```

## Best Practices

### Test Organization

- Group related tests in describe blocks
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)
- Keep tests independent and isolated

### Mocking

- Mock external dependencies
- Use realistic test data
- Reset mocks between tests
- Test error scenarios

### Performance

- Keep tests fast (<5 minutes total)
- Use parallel execution
- Optimize test data
- Monitor test performance

### Maintenance

- Update tests when features change
- Remove obsolete tests
- Keep test data current
- Document test scenarios

## Troubleshooting

### Common Issues

1. **Test Timeouts**: Increase timeout values
2. **Flaky Tests**: Add proper waits and assertions
3. **Mock Issues**: Check mock setup and teardown
4. **Coverage Issues**: Add missing test cases

### Debug Tools

- **Vitest UI**: Visual test runner
- **Playwright Inspector**: E2E test debugging
- **k6 Dashboard**: Performance test monitoring
- **axe DevTools**: Accessibility testing

## Contributing

### Adding New Tests

1. Create test file in appropriate directory
2. Follow naming convention: `*.test.{ts,tsx}` or `*.spec.ts`
3. Add test to appropriate test suite
4. Update documentation if needed

### Test Review Checklist

- [ ] Tests cover the functionality
- [ ] Tests are independent and isolated
- [ ] Tests use appropriate assertions
- [ ] Tests handle error scenarios
- [ ] Tests are maintainable and readable
- [ ] Tests follow project conventions

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [Jest Documentation](https://jestjs.io/)
- [k6 Documentation](https://k6.io/docs/)
- [axe-core Documentation](https://github.com/dequelabs/axe-core)
- [Testing Library Documentation](https://testing-library.com/)
