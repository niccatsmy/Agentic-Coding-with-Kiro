# Development Environment Setup

## Prerequisites

### Required Software
- **Node.js**: v20.0.0 or later
- **npm**: v10.0.0 or later
- **AWS CLI**: v2.x
- **Git**: Latest version

### Verify Installation
```bash
node --version  # Should be >= v20.0.0
npm --version   # Should be >= v10.0.0
aws --version   # Should be v2.x
git --version
```

## Initial Setup

### 1. Clone and Install
```bash
git clone <repository-url>
cd MyCoolChatbot
npm install
```

### 2. Configure AWS CLI
```bash
aws configure --profile dev
# Enter your AWS credentials
# Default region: us-east-1
# Default output format: json
```

### 3. Build Project
```bash
npm run build
```

### 4. Run Tests
```bash
npm test
```

## Development Tools

### TypeScript
- **Version**: 5.3.3
- **Mode**: Strict mode enabled
- **Config**: `tsconfig.base.json` (shared), workspace-specific configs extend base

### ESLint
- **Config**: `.eslintrc.js`
- **Rules**: TypeScript recommended + custom naming conventions
- **Run**: `npm run lint`
- **Fix**: `npm run lint:fix`

### Prettier
- **Config**: `.prettierrc`
- **Run**: `npm run format`
- **Check**: `npm run format:check`

### Jest
- **Config**: `jest.config.js`
- **Coverage Threshold**: 80%
- **Run**: `npm test`
- **Watch**: `npm run test:watch`
- **Coverage**: `npm run test:coverage`

### Husky (Git Hooks)
- **Pre-commit**: Runs lint-staged (lint + format on staged files)
- **Setup**: Automatic via `npm install`

## Available Scripts

### Root Level
```bash
npm run build              # Build all workspaces
npm run build:backend      # Build backend only
npm run build:frontend     # Build frontend only
npm run build:infra        # Build infrastructure only

npm test                   # Run all tests
npm run test:watch         # Run tests in watch mode
npm run test:coverage      # Run tests with coverage

npm run lint               # Lint all code
npm run lint:fix           # Lint and auto-fix

npm run format             # Format all code
npm run format:check       # Check formatting

npm run typecheck          # Type check without emitting

npm run validate           # Run all quality checks
npm run clean              # Clean all build artifacts
```

### Backend (`implementation/backend`)
```bash
npm run build              # Compile TypeScript
npm run build:watch        # Compile in watch mode
npm test                   # Run tests
npm run lint               # Lint code
```

### Frontend (`implementation/frontend`)
```bash
npm start                  # Start dev server (port 3000)
npm run build              # Production build
npm test                   # Run tests
npm run lint               # Lint code
```

### Infrastructure (`implementation/infrastructure`)
```bash
npm run build              # Compile TypeScript
npm run cdk                # Run CDK commands
npm run deploy             # Deploy to default profile
npm run deploy:dev         # Deploy to dev profile
npm run deploy:prod        # Deploy to prod profile
npm run diff               # Show deployment diff
npm run synth              # Synthesize CloudFormation
npm run destroy            # Destroy stack
```

### Utility Scripts (`scripts/`)
```bash
./scripts/setup.sh         # Clean install and build
./scripts/validate.sh      # Run all quality checks
./scripts/deploy.sh dev    # Deploy to dev environment
```

## Environment Configuration

### Local Development
Create `.env.local` in workspace roots (gitignored):

**Backend** (`implementation/backend/.env.local`):
```bash
AWS_REGION=us-east-1
LOG_LEVEL=debug
TABLE_NAME=chatbot-dev-conversations
```

**Frontend** (`implementation/frontend/.env.local`):
```bash
REACT_APP_API_URL=http://localhost:3001
REACT_APP_ENVIRONMENT=development
```

### AWS Configuration
```bash
# ~/.aws/credentials
[dev]
aws_access_key_id = YOUR_KEY
aws_secret_access_key = YOUR_SECRET

[prod]
aws_access_key_id = YOUR_KEY
aws_secret_access_key = YOUR_SECRET

# ~/.aws/config
[profile dev]
region = us-east-1
output = json

[profile prod]
region = us-east-1
output = json
```

## IDE Setup

### VS Code (Recommended)
Install extensions:
- ESLint
- Prettier
- TypeScript and JavaScript Language Features

**Settings** (`.vscode/settings.json`):
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

## Troubleshooting

### Build Errors
```bash
# Clean and reinstall
npm run clean
rm -rf node_modules package-lock.json
npm install
npm run build
```

### TypeScript Errors
```bash
# Check TypeScript version
npx tsc --version

# Type check specific workspace
cd implementation/backend
npm run typecheck
```

### Test Failures
```bash
# Run with verbose output
npm test -- --verbose

# Run specific test
npm test -- MessageService.test.ts

# Clear Jest cache
npx jest --clearCache
```

### CDK Issues
```bash
# Bootstrap CDK (first time only)
cd implementation/infrastructure
cdk bootstrap --profile dev

# Check CDK version
cdk --version

# View synthesized template
cdk synth
```

## Quality Checks

### Pre-Commit
Automatically runs on `git commit`:
- ESLint on staged `.ts` and `.tsx` files
- Prettier on staged files

### Pre-Push (Manual)
Run before pushing:
```bash
npm run validate
```

This runs:
1. Format check
2. Lint
3. Type check
4. Tests with coverage
5. Build

### CI/CD
Same checks run in CI pipeline.

## Common Tasks

### Add New Dependency
```bash
# Root dependency (dev tools)
npm install -D <package> -w root

# Backend dependency
npm install <package> -w implementation/backend

# Frontend dependency
npm install <package> -w implementation/frontend

# Infrastructure dependency
npm install <package> -w implementation/infrastructure
```

### Update Dependencies
```bash
# Check outdated
npm outdated

# Update specific package
npm update <package>

# Update all (carefully)
npm update

# Audit security
npm audit
npm audit fix
```

### Create New Component
```bash
# Frontend component
cd implementation/frontend/src/components
mkdir MyComponent
touch MyComponent/MyComponent.tsx
touch MyComponent/MyComponent.test.tsx
touch MyComponent/index.ts
```

### Create New Lambda Handler
```bash
# Backend handler
cd implementation/backend/src/handlers
touch myHandler.ts
touch myHandler.test.ts
```

## Getting Help

- Check [PROJECT_STANDARDS.md](.kiro/steering/PROJECT_STANDARDS.md)
- Review [CONTRIBUTING.md](.kiro/steering/CONTRIBUTING.md)
- Ask in team chat
- Review existing code for patterns
