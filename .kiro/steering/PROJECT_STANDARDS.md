# Project Standards

## Naming Conventions

### Files & Folders
- **Components**: PascalCase - `ChatMessage.tsx`, `UserProfile.tsx`
- **Utilities**: camelCase - `formatDate.ts`, `apiClient.ts`
- **Hooks**: camelCase with `use` prefix - `useAuth.ts`, `useChatHistory.ts`
- **Types**: PascalCase - `ChatTypes.ts`, `UserTypes.ts`
- **Tests**: Match source file with `.test.ts` suffix - `apiClient.test.ts`
- **Folders**: kebab-case - `chat-interface/`, `user-management/`

### AWS Resources
- **Pattern**: `{project}-{environment}-{service}-{resource}`
- **Examples**:
  - Lambda: `chatbot-prod-api-handler`
  - DynamoDB: `chatbot-prod-conversations-table`
  - S3: `chatbot-prod-assets-bucket`
  - API Gateway: `chatbot-prod-rest-api`

### Code Elements
- **Variables/Functions**: camelCase - `getUserData()`, `messageCount`
- **Classes**: PascalCase - `ChatService`, `MessageProcessor`
- **Interfaces**: PascalCase with `I` prefix - `IMessage`, `IUserProfile`
- **Types**: PascalCase - `MessageType`, `UserRole`
- **Constants**: UPPER_SNAKE_CASE - `MAX_MESSAGE_LENGTH`, `API_TIMEOUT`
- **Enums**: PascalCase - `MessageStatus`, `UserRole`

## Code Standards

### TypeScript
```typescript
// Use explicit types, avoid 'any'
function processMessage(message: IMessage): Promise<void> {
  // Implementation
}

// Use interfaces for objects
interface IMessage {
  id: string;
  content: string;
  timestamp: number;
  userId: string;
}

// Use type for unions/primitives
type MessageStatus = 'pending' | 'sent' | 'delivered' | 'failed';

// Prefer const, avoid var
const MAX_RETRIES = 3;

// Use optional chaining and nullish coalescing
const userName = user?.profile?.name ?? 'Anonymous';
```

### React
```typescript
// Functional components with TypeScript
interface ChatMessageProps {
  message: IMessage;
  onDelete?: (id: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onDelete }) => {
  // Hooks at top
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Event handlers with 'handle' prefix
  const handleDelete = () => {
    onDelete?.(message.id);
  };
  
  return (
    <div className="chat-message">
      {message.content}
    </div>
  );
};

// Custom hooks
export const useChatMessages = (conversationId: string) => {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Implementation
  
  return { messages, loading };
};
```

### AWS CDK
```typescript
// Stack naming and organization
export class ChatbotApiStack extends Stack {
  constructor(scope: Construct, id: string, props: ChatbotApiStackProps) {
    super(scope, id, props);
    
    // Group related resources
    const table = new Table(this, 'ConversationsTable', {
      tableName: `${props.projectName}-${props.environment}-conversations`,
      partitionKey: { name: 'conversationId', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.RETAIN,
    });
    
    // Lambda with bundled dependencies
    const handler = new Function(this, 'ApiHandler', {
      functionName: `${props.projectName}-${props.environment}-api-handler`,
      runtime: Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: Code.fromAsset('../backend', {
        bundling: {
          image: Runtime.NODEJS_20_X.bundlingImage,
          command: [
            'bash', '-c',
            'npm install --omit=dev --cache /tmp/.npm && cp -r . /asset-output/',
          ],
          user: 'root',
        },
      }),
      environment: {
        TABLE_NAME: table.tableName,
        ENVIRONMENT: props.environment,
        // Note: AWS_REGION is automatically set by Lambda runtime
      },
    });
    
    // Grant permissions explicitly
    table.grantReadWriteData(handler);
  }
}
```

**Lambda Deployment Best Practices:**
- Always bundle dependencies with Lambda code using CDK bundling
- Never set AWS_REGION manually (Lambda runtime provides it)
- Use `npm install --omit=dev --cache /tmp/.npm` in bundling command
- Set `user: 'root'` in bundling config to avoid permission issues
- DynamoDB tables: avoid duplicate partition/sort keys
- Use `Code.fromAsset` with bundling, not just compiled `dist/` folder

### Error Handling
```typescript
// Use custom error classes
class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Handle errors explicitly
try {
  await processMessage(message);
} catch (error) {
  if (error instanceof ValidationError) {
    logger.warn('Validation failed', { error: error.message });
  } else {
    logger.error('Unexpected error', { error });
    throw error;
  }
}

// Lambda error responses
return {
  statusCode: 400,
  body: JSON.stringify({
    error: 'ValidationError',
    message: 'Invalid message format',
  }),
};
```

## Documentation Standards

### Code Comments
```typescript
/**
 * Processes incoming chat messages and stores them in DynamoDB.
 * 
 * @param message - The message to process
 * @param userId - ID of the user sending the message
 * @returns Promise resolving to the stored message ID
 * @throws ValidationError if message format is invalid
 */
async function processMessage(message: string, userId: string): Promise<string> {
  // Implementation
}

// Inline comments for complex logic only
// Calculate exponential backoff: 2^attempt * 100ms
const delay = Math.pow(2, attempt) * 100;
```

### README Structure
```markdown
# Component/Service Name

Brief description (1-2 sentences).

## Purpose
What problem does this solve?

## Usage
```typescript
// Code example
```

## Configuration
- Environment variables
- Required permissions

## Dependencies
- List key dependencies

## Testing
How to run tests
```

### API Documentation
```typescript
/**
 * POST /messages
 * 
 * Request:
 * {
 *   "conversationId": "string",
 *   "content": "string",
 *   "userId": "string"
 * }
 * 
 * Response 200:
 * {
 *   "messageId": "string",
 *   "timestamp": number
 * }
 * 
 * Response 400: Validation error
 * Response 500: Server error
 */
```

## Version Control

### Branch Strategy
- `main` - Production-ready code
- `develop` - Integration branch
- `feature/{ticket-id}-{description}` - Feature branches
- `fix/{ticket-id}-{description}` - Bug fixes
- `hotfix/{description}` - Production hotfixes

### Commit Messages
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting, missing semicolons
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples**:
```
feat(chat): add message editing functionality

Implement edit message feature with optimistic updates
and conflict resolution.

Closes #123
```

```
fix(api): handle rate limiting errors

Add exponential backoff for rate-limited requests.
```

### Pull Request Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Feature
- [ ] Bug fix
- [ ] Documentation
- [ ] Refactoring

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows project standards
- [ ] Documentation updated
- [ ] No console.log statements
- [ ] TypeScript strict mode passes
```

## Quality Gates

### Code Quality
- **TypeScript**: Strict mode enabled, no `any` types
- **Linting**: ESLint passes with no warnings
- **Formatting**: Prettier applied consistently
- **Test Coverage**: Minimum 80% for business logic
- **Bundle Size**: Frontend chunks < 200KB

### Security
- **Dependencies**: No high/critical vulnerabilities
- **Secrets**: No hardcoded credentials
- **IAM**: Least privilege principle
- **Input Validation**: All user inputs validated
- **HTTPS**: All endpoints use TLS

### Performance
- **API Response**: < 500ms p95
- **Frontend Load**: < 3s initial load
- **Lambda Cold Start**: < 1s
- **Database Queries**: Indexed, < 100ms

### Acceptance Criteria Template
```markdown
## Feature: [Feature Name]

### Functional Requirements
- [ ] User can perform action X
- [ ] System validates input Y
- [ ] Error message shown for condition Z

### Non-Functional Requirements
- [ ] Response time < 500ms
- [ ] Works on mobile devices
- [ ] Accessible (WCAG 2.1 AA)

### Testing
- [ ] Unit tests cover edge cases
- [ ] Integration tests verify flow
- [ ] Manual testing completed

### Documentation
- [ ] API documentation updated
- [ ] User guide updated
- [ ] Code comments added
```

## Environment Configuration

### Environment Variables
```bash
# Development
NODE_ENV=development
AWS_REGION=us-east-1
LOG_LEVEL=debug

# Production
NODE_ENV=production
AWS_REGION=us-east-1
LOG_LEVEL=info
```

### Configuration Files
- `.env.local` - Local development (gitignored)
- `.env.development` - Development environment
- `.env.production` - Production environment
- `cdk.context.json` - CDK context (committed)

## Deployment

### Pre-Deployment Checklist
- [ ] All tests passing
- [ ] Code reviewed and approved
- [ ] Documentation updated
- [ ] Environment variables configured
- [ ] Database migrations ready
- [ ] Rollback plan documented

### Deployment Process
1. Merge to `develop` branch
2. Run integration tests
3. Deploy to staging environment
4. Smoke tests in staging
5. Merge to `main`
6. Deploy to production
7. Monitor metrics and logs

### Rollback Procedure
1. Identify issue in production
2. Revert deployment via CDK
3. Verify rollback successful
4. Document incident
5. Create hotfix if needed


## Common Pitfalls to Avoid

### Lambda Deployment
- **Don't**: Use `Code.fromAsset('../backend/dist')` without dependencies
- **Do**: Use CDK bundling with `npm install --omit=dev --cache /tmp/.npm` to include node_modules
- **Don't**: Set `AWS_REGION` in Lambda environment variables (reserved)
- **Do**: Use `process.env.AWS_REGION` (automatically provided by runtime)
- **Don't**: Run bundling without `user: 'root'` (causes permission errors)
- **Do**: Set `user: 'root'` in bundling configuration

### DynamoDB Schema
- **Don't**: Use same attribute for both partition key and sort key
- **Do**: Use single partition key if no sort key needed
- **Don't**: Duplicate key names: `Key: { conversationId, conversationId }`
- **Do**: Single key: `Key: { conversationId: conversationId }`

### Frontend Build Tools
- **Don't**: Use Create React App (deprecated, 878+ deprecated packages)
- **Do**: Use Vite (modern, 10-100x faster, actively maintained)

### TypeScript Compilation
- **Don't**: Deploy only compiled JS without dependencies
- **Do**: Bundle source + node_modules for Lambda deployment
