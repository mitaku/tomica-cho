---
name: gen-test
description: Generate comprehensive tests using the test-engineer agent
---

Generate comprehensive tests using the test-engineer agent. This command automatically detects the testing framework in your project and creates appropriate unit, integration, or E2E tests.

## Usage

```
/gen-test <file_or_function> [options]
```

## Options

- `--unit` - Create unit tests only
- `--integration` - Create integration tests
- `--e2e` - Create end-to-end tests
- `--all` - Create all types of tests
- `--coverage` - Include edge cases for maximum coverage

## Examples

```
/gen-test src/utils/calculator.js
/gen-test UserService.createUser --unit
/gen-test api/endpoints/auth.py --integration
/gen-test "shopping cart workflow" --e2e
```

## Agent Invocation

@test-engineer Please create comprehensive tests for: {{PROMPT}}
