# Patchwave Performance Testing Suite

A comprehensive performance testing suite for the Patchwave application, covering load testing, stress testing, volume testing, spike testing, memory testing, API performance, database performance, WebSocket performance, file upload performance, and frontend performance.

## Overview

This performance testing suite provides:

- **Load Testing**: API endpoint load testing with k6
- **Stress Testing**: High traffic scenario testing
- **Volume Testing**: Large dataset testing
- **Spike Testing**: Traffic spike testing
- **Memory Testing**: Memory usage and leak testing
- **API Testing**: Response time and consistency testing
- **Database Testing**: Database performance testing
- **WebSocket Testing**: Real-time communication performance
- **File Upload Testing**: File upload performance testing
- **Frontend Testing**: Lighthouse-based frontend performance testing
- **Bundle Analysis**: JavaScript bundle size and performance analysis

## Prerequisites

### Required Tools

1. **k6** - Load testing tool

   ```bash
   # Install k6
   brew install k6  # macOS
   # or
   sudo apt-get install k6  # Ubuntu
   # or download from https://k6.io/docs/getting-started/installation/
   ```

2. **Node.js** - JavaScript runtime

   ```bash
   # Install Node.js (v18 or higher)
   https://nodejs.org/
   ```

3. **Chrome/Chromium** - For Lighthouse testing
   ```bash
   # Install Chrome
   brew install --cask google-chrome  # macOS
   # or download from https://www.google.com/chrome/
   ```

### Optional Tools

1. **Lighthouse** - Frontend performance testing

   ```bash
   npm install -g lighthouse
   ```

2. **Chrome Launcher** - Chrome automation
   ```bash
   npm install chrome-launcher
   ```

## Installation

1. Navigate to the performance testing directory:

   ```bash
   cd tests/performance
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

## Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Base URL for testing
BASE_URL=http://localhost:3000

# k6 configuration
K6_PATH=k6

# Lighthouse configuration
LIGHTHOUSE_PATH=lighthouse

# Test configuration
TEST_DURATION=10m
TEST_VUS=20

# Performance budgets
PERFORMANCE_BUDGETS_FILE=./performance-budgets.json
```

### Performance Budgets

Performance budgets are defined in `performance-budgets.json`. Key budgets include:

- **Core Web Vitals**:
  - First Contentful Paint: 1500ms
  - Largest Contentful Paint: 2500ms
  - Cumulative Layout Shift: 0.1
  - Total Blocking Time: 300ms

- **Bundle Sizes**:
  - Total Bundle: 5MB
  - JavaScript: 3MB
  - CSS: 500KB
  - Images: 1MB

- **API Performance**:
  - 50th percentile: 200ms
  - 95th percentile: 500ms
  - 99th percentile: 1000ms

## Usage

### Running All Tests

```bash
# Run all performance tests
node run-performance-tests.js

# Run specific tests
node run-performance-tests.js load stress api

# Run with custom configuration
BASE_URL=http://staging.example.com node run-performance-tests.js
```

### Individual Test Execution

#### Load Testing

```bash
k6 run --duration 10m --vus 20 load-test.js
```

#### Stress Testing

```bash
k6 run --duration 15m --vus 50 stress-test.js
```

#### Volume Testing

```bash
k6 run --duration 20m --vus 15 volume-test.js
```

#### Spike Testing

```bash
k6 run --duration 10m --vus 100 spike-test.js
```

#### Memory Testing

```bash
k6 run --duration 10m --vus 10 memory-test.js
```

#### API Testing

```bash
k6 run --duration 15m --vus 20 api-test.js
```

#### Database Testing

```bash
k6 run --duration 20m --vus 15 database-test.js
```

#### WebSocket Testing

```bash
k6 run --duration 15m --vus 25 websocket-test.js
```

#### File Upload Testing

```bash
k6 run --duration 20m --vus 10 file-upload-test.js
```

#### Frontend Performance Testing

```bash
node lighthouse-test.js
```

#### Bundle Analysis

```bash
node bundle-analysis.js
```

### Test Scenarios

#### Load Testing Scenarios

- **Dashboard Load**: Test dashboard performance under normal load
- **Project Operations**: Test project creation, listing, and management
- **Audio Components**: Test audio component loading and processing
- **Collaboration**: Test collaboration features under load

#### Stress Testing Scenarios

- **High Traffic**: Test with 50-100 concurrent users
- **Resource Intensive**: Test database and file operations
- **Memory Intensive**: Test with large data structures
- **Concurrent Operations**: Test multiple simultaneous operations

#### Volume Testing Scenarios

- **Large Projects**: Test with projects containing extensive metadata
- **Bulk Operations**: Test bulk data creation and processing
- **Large Audio Files**: Test with large audio buffers
- **Data Aggregation**: Test analytics and reporting queries

#### Spike Testing Scenarios

- **Traffic Spikes**: Test rapid traffic increases
- **Authentication Spikes**: Test authentication under high load
- **WebSocket Spikes**: Test real-time communication spikes
- **File Upload Spikes**: Test concurrent file uploads

## Test Results

### Output Files

Test results are saved in the following locations:

- **k6 Results**: `results/` directory (JSON format)
- **Lighthouse Results**: `reports/` directory (JSON format)
- **Bundle Analysis**: `reports/` directory (JSON format)
- **Performance Reports**: `reports/` directory (JSON format)

### Result Interpretation

#### k6 Results

- **Response Time**: P50, P95, P99 percentiles
- **Error Rate**: Percentage of failed requests
- **Throughput**: Requests per second
- **Virtual Users**: Number of concurrent users

#### Lighthouse Results

- **Performance Score**: 0-100 score
- **Core Web Vitals**: FCP, LCP, CLS, TBT metrics
- **Opportunities**: Performance optimization suggestions
- **Diagnostics**: Performance issues and recommendations

#### Bundle Analysis Results

- **Bundle Size**: Total and per-category sizes
- **File Count**: Number of files in each category
- **Performance Impact**: Estimated load and parse times
- **Optimization Recommendations**: Suggestions for improvement

## Performance Monitoring

### Continuous Monitoring

Set up continuous performance monitoring:

```bash
# Run tests in CI/CD pipeline
npm run test:performance

# Schedule regular performance tests
crontab -e
# Add: 0 2 * * * /path/to/performance-tests/run-performance-tests.js
```

### Alerting

Configure alerts for performance budget violations:

- **Critical**: Budget exceeded by 20%
- **Warning**: Budget exceeded by 10%
- **Info**: Budget exceeded by 5%

### Dashboard Integration

Integrate with monitoring dashboards:

- **Grafana**: Visualize performance metrics
- **Prometheus**: Store time-series data
- **DataDog**: Monitor application performance
- **New Relic**: APM and performance monitoring

## Troubleshooting

### Common Issues

1. **k6 Installation Issues**

   ```bash
   # Verify k6 installation
   k6 version

   # Reinstall if needed
   brew uninstall k6 && brew install k6
   ```

2. **Chrome/Lighthouse Issues**

   ```bash
   # Install Chrome dependencies
   npm install chrome-launcher

   # Verify Chrome installation
   google-chrome --version
   ```

3. **Memory Issues**

   ```bash
   # Increase Node.js memory limit
   node --max-old-space-size=4096 run-performance-tests.js
   ```

4. **Network Issues**

   ```bash
   # Check network connectivity
   curl -I http://localhost:3000

   # Verify API endpoints
   curl http://localhost:3000/api/health
   ```

### Performance Issues

1. **Slow Test Execution**
   - Reduce test duration
   - Decrease virtual users
   - Optimize test scenarios

2. **Memory Leaks**
   - Monitor memory usage during tests
   - Check for circular references
   - Optimize data structures

3. **High CPU Usage**
   - Reduce concurrent operations
   - Optimize test algorithms
   - Use more efficient data structures

## Best Practices

### Test Design

- Start with small tests and gradually increase load
- Test realistic user scenarios
- Include both happy path and error scenarios
- Test edge cases and boundary conditions

### Performance Optimization

- Monitor performance budgets continuously
- Optimize based on test results
- Implement performance monitoring in production
- Regular performance reviews and updates

### Test Maintenance

- Update tests when application changes
- Review and update performance budgets
- Monitor test execution time and resources
- Document test scenarios and results

## Contributing

### Adding New Tests

1. Create new test file in appropriate directory
2. Follow existing test patterns and conventions
3. Add test configuration to `run-performance-tests.js`
4. Update documentation and README
5. Test and validate new functionality

### Test Patterns

```javascript
// k6 test pattern
import { check, sleep } from "k6";
import http from "k6/http";

export let options = {
  vus: 10,
  duration: "10m",
  thresholds: {
    http_req_duration: ["p(95)<500"],
    http_req_failed: ["rate<0.1"],
  },
};

export default function () {
  const response = http.get("http://localhost:3000/api/test");

  check(response, {
    "status is 200": r => r.status === 200,
    "response time < 500ms": r => r.timings.duration < 500,
  });

  sleep(1);
}
```

### Lighthouse Test Pattern

```javascript
// Lighthouse test pattern
import { runLighthouseTest } from "./lighthouse-config.js";

export async function testCustomPage(url) {
  const result = await runLighthouseTest(url);

  if (result.success) {
    console.log(`Score: ${result.score}`);
    return result;
  } else {
    console.error(`Error: ${result.error}`);
    return result;
  }
}
```

## License

This performance testing suite is part of the Patchwave project and follows the same license terms.

## Support

For issues and questions:

1. Check the troubleshooting section
2. Review test logs and error messages
3. Check performance budgets and thresholds
4. Consult the main project documentation
5. Create an issue in the project repository
