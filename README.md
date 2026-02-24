# MyCoolChatbot

AI-powered chatbot application built with AWS services, React, and TypeScript.

## Quick Start

```bash
# Install dependencies
npm install

# Build all packages
npm run build

# Deploy to AWS
cd implementation/infrastructure
cdk deploy --context environment=dev

# Start frontend (after deployment)
cd ../frontend
npm run dev
```

The frontend will be at http://localhost:3000

## Project Structure

```
MyCoolChatbot/
├── implementation/
│   ├── infrastructure/    # AWS CDK stacks
│   ├── backend/           # Lambda handlers and services
│   └── frontend/          # React application
├── scripts/               # Deployment and validation scripts
├── .kiro/
│   ├── steering/          # Development standards and conventions
│   └── specs/             # Feature specifications
└── package.json           # Root workspace configuration
```

## Prerequisites

- Node.js >= 22.0.0
- npm >= 10.0.0
- AWS CLI v2.x configured
- AWS CDK CLI (`npm install -g aws-cdk`)

## Development

### Setup
```bash
./scripts/setup.sh
```

### Available Scripts
```bash
npm run build              # Build all workspaces
npm test                   # Run all tests
npm run lint               # Lint code
npm run format             # Format code
npm run validate           # Run all quality checks
```

### Working with Components
```bash
# Backend
cd implementation/backend
npm run build:watch
npm test

# Frontend
cd implementation/frontend
npm run dev                # Dev server on port 3000

# Infrastructure
cd implementation/infrastructure
cdk diff                   # Preview changes
cdk deploy --profile dev   # Deploy to dev
```

## Documentation

- [Project Standards](.kiro/steering/PROJECT_STANDARDS.md) - Naming conventions, code standards, quality gates
- [Contributing](.kiro/steering/CONTRIBUTING.md) - Development workflow and guidelines
- [Development Setup](.kiro/steering/DEVELOPMENT_SETUP.md) - Environment configuration and tools
- [Spec-Driven Development](.kiro/steering/SPEC_DRIVEN_DEVELOPMENT.md) - How we build features

## Architecture

See [chatbot-app spec](.kiro/specs/chatbot-app/design.md) for system architecture and component boundaries.

**Tech Stack:**
- **Frontend**: React 18, TypeScript, Vite (not Create React App), AWS Cloudscape Design System
- **Backend**: AWS Lambda (Node.js 22), TypeScript
- **Infrastructure**: AWS CDK, DynamoDB, API Gateway, Cognito, Bedrock
- **Testing**: Jest, React Testing Library, Vitest
- **Tooling**: ESLint, Prettier, Husky

**Critical Rules:**
- Use Vite for React apps (not Create React App - deprecated)
- Lambda: Always bundle dependencies with CDK bundling
- Lambda: Never set AWS_REGION env var (auto-provided by runtime)
- DynamoDB: Don't use same attribute for partition and sort key

## Deployment

```bash
# Build backend and infrastructure
npm run build:backend
npm run build:infra

# Deploy to dev
cd implementation/infrastructure
cdk deploy --context environment=dev

# Deploy to production
cdk deploy --context environment=prod
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## Quality Checks

```bash
# Run all checks (format, lint, typecheck, test, build)
./scripts/validate.sh
```

Pre-commit hooks automatically run linting and formatting on staged files.

## Contributing

See [CONTRIBUTING.md](.kiro/steering/CONTRIBUTING.md) for development workflow, PR guidelines, and code review process.

## License

[Your License Here]
