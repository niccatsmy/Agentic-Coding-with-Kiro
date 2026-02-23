# Contributing to MyCoolChatbot

## Getting Started

### Prerequisites
- Node.js 20.x or later
- AWS CLI configured
- AWS CDK CLI installed (`npm install -g aws-cdk`)
- Git

### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd MyCoolChatbot

# Install dependencies
npm install

# Build all workspaces
npm run build

# Run tests
npm test
```

## Development Workflow

### 1. Create a Branch
```bash
git checkout develop
git pull origin develop
git checkout -b feature/TICKET-123-add-message-editing
```

### 2. Make Changes
- Follow [PROJECT_STANDARDS.md](PROJECT_STANDARDS.md)
- Write tests for new functionality
- Update documentation as needed
- Keep commits focused and atomic

### 3. Test Locally
```bash
# Run unit tests
npm test

# Run specific workspace tests
npm test -w implementation/backend

# Build all packages
npm run build

# Deploy to personal dev stack (optional)
cd implementation/infrastructure
cdk deploy --profile dev
```

### 4. Commit Changes
Follow commit message conventions:
```bash
git add .
git commit -m "feat(chat): add message editing functionality

Implement edit message feature with optimistic updates.

Closes #123"
```

### 5. Push and Create PR
```bash
git push origin feature/TICKET-123-add-message-editing
```

Create pull request on GitHub targeting `develop` branch.

## Pull Request Guidelines

### PR Title Format
```
<type>(<scope>): <description>
```

Example: `feat(api): add rate limiting middleware`

### PR Description Template
```markdown
## Description
Brief description of what this PR does and why.

## Changes
- Added X functionality
- Updated Y component
- Fixed Z issue

## Type of Change
- [ ] Feature
- [ ] Bug fix
- [ ] Documentation
- [ ] Refactoring
- [ ] Performance improvement

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manual testing completed
- [ ] Tested on mobile devices (if UI change)

## Screenshots (if applicable)
Add screenshots for UI changes.

## Checklist
- [ ] Code follows PROJECT_STANDARDS.md
- [ ] TypeScript strict mode passes
- [ ] ESLint passes with no warnings
- [ ] Documentation updated
- [ ] No console.log or debug statements
- [ ] Environment variables documented
- [ ] Breaking changes documented

## Related Issues
Closes #123
Related to #456
```

### Review Process
1. Automated checks must pass (tests, linting, build)
2. At least one approval required
3. Address all review comments
4. Squash commits if requested
5. Merge to `develop` after approval

## Code Review Guidelines

### As a Reviewer
- Review within 24 hours
- Be constructive and specific
- Focus on logic, security, and maintainability
- Approve only if you'd be comfortable deploying it
- Use GitHub suggestions for small fixes

### As an Author
- Respond to all comments
- Ask questions if feedback is unclear
- Make requested changes promptly
- Mark conversations as resolved after addressing
- Thank reviewers for their time

## Testing Standards

### Unit Tests
```typescript
describe('MessageService', () => {
  describe('createMessage', () => {
    it('should create message with valid input', async () => {
      const message = await service.createMessage({
        content: 'Hello',
        userId: 'user-123',
      });
      
      expect(message.id).toBeDefined();
      expect(message.content).toBe('Hello');
    });
    
    it('should throw ValidationError for empty content', async () => {
      await expect(
        service.createMessage({ content: '', userId: 'user-123' })
      ).rejects.toThrow(ValidationError);
    });
  });
});
```

### Integration Tests
- Test API endpoints end-to-end
- Use test database/resources
- Clean up after tests
- Mock external services

### Test Coverage
- Minimum 80% coverage for business logic
- 100% coverage for critical paths
- Test edge cases and error conditions

## Documentation Requirements

### Code Documentation
- JSDoc comments for public functions
- Inline comments for complex logic
- README.md in each package
- API documentation for endpoints

### When to Update Docs
- Adding new features
- Changing APIs or interfaces
- Modifying configuration
- Adding environment variables
- Changing deployment process

## Common Tasks

### Adding a New Lambda Function
1. Create handler in `implementation/backend/src/handlers/`
2. Add function to CDK stack in `implementation/infrastructure/`
3. Add unit tests
4. Update API documentation
5. Add environment variables if needed

### Adding a New React Component
1. Create component in `implementation/frontend/src/components/`
2. Add TypeScript interface for props
3. Add unit tests with React Testing Library
4. Update Storybook (if applicable)
5. Document usage in component README

### Updating Dependencies
```bash
# Check for outdated packages
npm outdated

# Update specific package
npm update <package-name>

# Update all packages (carefully)
npm update

# Audit for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

### Running Local Development
```bash
# Backend (Lambda functions)
cd implementation/backend
npm run build
npm run test:watch

# Frontend
cd implementation/frontend
npm start

# Infrastructure (CDK)
cd implementation/infrastructure
npm run build
cdk diff
```

## Troubleshooting

### Build Failures
```bash
# Clean and rebuild
rm -rf node_modules package-lock.json
npm install
npm run build
```

### CDK Deployment Issues
```bash
# Check CDK version
cdk --version

# Bootstrap if needed
cdk bootstrap

# View diff before deploy
cdk diff

# Deploy with verbose logging
cdk deploy --verbose
```

### Test Failures
```bash
# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- MessageService.test.ts

# Run tests in watch mode
npm test -- --watch
```

## Getting Help

- Check [PROJECT_STANDARDS.md](PROJECT_STANDARDS.md) for standards
- Review existing code for examples
- Ask in team chat before creating PR
- Tag relevant team members in PR for review

## Release Process

### Version Numbering
Follow Semantic Versioning (semver):
- **Major**: Breaking changes (v2.0.0)
- **Minor**: New features, backward compatible (v1.1.0)
- **Patch**: Bug fixes (v1.0.1)

### Creating a Release
1. Update CHANGELOG.md
2. Update version in package.json files
3. Create release branch: `release/v1.2.0`
4. Deploy to staging and test
5. Merge to `main`
6. Tag release: `git tag v1.2.0`
7. Deploy to production
8. Merge back to `develop`

## Code of Conduct

- Be respectful and professional
- Provide constructive feedback
- Help others learn and grow
- Focus on the code, not the person
- Assume good intentions
