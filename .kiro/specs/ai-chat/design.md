# AI Chat Conversations Design

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React App (AWS Cloudscape Design System + Vite)          │  │
│  │  ┌────────────────┐  ┌──────────────┐  ┌──────────────┐ │  │
│  │  │ ChatInterface  │  │ MessageBubble│  │ConversationList│ │
│  │  └────────────────┘  └──────────────┘  └──────────────┘ │  │
│  │  ┌────────────────┐  ┌──────────────┐                   │  │
│  │  │  chatStore     │  │ convStore    │  (Zustand)        │  │
│  │  └────────────────┘  └──────────────┘                   │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │         API Client (auth interceptors)             │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API GATEWAY (REST)                        │
│  POST   /conversations                                          │
│  GET    /conversations                                          │
│  GET    /conversations/{id}                                     │
│  POST   /conversations/{id}/messages                            │
│  GET    /conversations/{id}/messages                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        LAMBDA LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  ChatHandler (Node.js 20, TypeScript)                    │  │
│  │  ┌────────────────┐  ┌──────────────┐  ┌──────────────┐ │  │
│  │  │  ChatService   │  │  AIService   │  │  ConvService │ │  │
│  │  └────────────────┘  └──────────────┘  └──────────────┘ │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │  MessageRepository / ConversationRepository        │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  │  ┌────────────────────────────────────────────────────┐ │  │
│  │  │  Validation (Joi schemas)                          │ │  │
│  │  └────────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                    │                        │
                    ▼                        ▼
┌──────────────────────────┐   ┌──────────────────────────────┐
│   DynamoDB Tables        │   │   AWS Bedrock                │
│  ┌────────────────────┐  │   │  ┌────────────────────────┐ │
│  │  Conversations     │  │   │  │  Claude (Anthropic)    │ │
│  │  PK: convId        │  │   │  │  - Prompt compaction   │ │
│  │  SK: convId        │  │   │  │  - Context management  │ │
│  │  GSI: userId-time  │  │   │  └────────────────────────┘ │
│  └────────────────────┘  │   └──────────────────────────────┘
│  ┌────────────────────┐  │
│  │  Messages          │  │
│  │  PK: convId        │  │
│  │  SK: timestamp     │  │
│  └────────────────────┘  │
└──────────────────────────┘
```

## References

- System architecture: Project follows serverless patterns with React frontend, API Gateway, Lambda, and managed AWS services
- Development standards: `.kiro/steering/PROJECT_STANDARDS.md`
- AWS patterns: `.kiro/steering/aws-architecture.md` (if exists)

## Data Models

### Core Entities

```typescript
interface IConversation {
  conversationId: string;
  userId: string;
  title: string;
  createdAt: number;
  lastMessageAt: number;
  messageCount: number;
}

interface IMessage {
  messageId: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  metadata?: {
    model?: string;
    tokensUsed?: number;
    error?: boolean;
  };
}
```

### Request/Response Types

```typescript
interface ICreateConversationRequest {
  title?: string;
}

interface ICreateConversationResponse {
  conversation: IConversation;
}

interface IConversationListResponse {
  conversations: IConversation[];
  total: number;
}

interface ICreateMessageRequest {
  content: string;
}

interface ICreateMessageResponse {
  userMessage: IMessage;
  assistantMessage: IMessage;
}

interface IMessageListResponse {
  messages: IMessage[];
  conversationId: string;
}

interface IErrorResponse {
  error: string;
  message: string;
  details?: Record<string, unknown>;
}
```

## DynamoDB Schema

### Conversations Table

```
Table: chatbot-{env}-conversations
Partition Key: conversationId (String)
Sort Key: conversationId (String)

GSI: UserConversationsIndex
  Partition Key: userId (String)
  Sort Key: lastMessageAt (Number)
  Projection: ALL

Attributes:
  - conversationId: string (UUID)
  - userId: string
  - title: string
  - createdAt: number (Unix timestamp)
  - lastMessageAt: number (Unix timestamp)
  - messageCount: number

Billing: On-demand
```

### Messages Table

```
Table: chatbot-{env}-messages
Partition Key: conversationId (String)
Sort Key: timestamp (Number)

Attributes:
  - messageId: string (UUID)
  - conversationId: string
  - role: string (user | assistant | system)
  - content: string
  - timestamp: number (Unix timestamp)
  - metadata: map (optional)

Billing: On-demand
```

## API Contracts

### POST /conversations
Create a new conversation.

- **Request**: `ICreateConversationRequest`
- **Response 201**: `ICreateConversationResponse`
- **Errors**: 400 (validation), 401 (unauthorized), 500 (server error)

### GET /conversations
List user's conversations (last 20, sorted by most recent).

- **Query Parameters**: `limit` (optional, default 20)
- **Response 200**: `IConversationListResponse`
- **Errors**: 401 (unauthorized), 500 (server error)

### GET /conversations/{id}
Get conversation details.

- **Path Parameters**: `id` (conversationId)
- **Response 200**: `IConversation`
- **Errors**: 401 (unauthorized), 404 (not found), 500 (server error)

### POST /conversations/{id}/messages
Send a message and receive AI response.

- **Path Parameters**: `id` (conversationId)
- **Request**: `ICreateMessageRequest`
- **Response 201**: `ICreateMessageResponse`
- **Errors**: 400 (validation), 401 (unauthorized), 404 (conversation not found), 500 (server error), 503 (Bedrock unavailable)

### GET /conversations/{id}/messages
Get all messages in a conversation.

- **Path Parameters**: `id` (conversationId)
- **Response 200**: `IMessageListResponse`
- **Errors**: 401 (unauthorized), 404 (not found), 500 (server error)

## Components

### Infrastructure Layer

**ConversationsTable (DynamoDB)**
DynamoDB table for storing conversation metadata with GSI for efficient user queries.

**MessagesTable (DynamoDB)**
DynamoDB table for storing messages with conversationId partition key and timestamp sort key.

**ChatApi (API Gateway)**
REST API with 5 endpoints for conversation and message operations, CORS enabled.

**ChatHandler (Lambda)**
Node.js 20 Lambda function handling all API requests, with IAM permissions for DynamoDB and Bedrock.

### Backend Services

**ConversationRepository**
Data access layer for conversations table. Methods: create, get, list, updateLastMessage.

**MessageRepository**
Data access layer for messages table. Methods: create, listByConversation.

**ConversationService**
Business logic for conversation management. Orchestrates repository calls and validation.

**ChatService**
Business logic for message handling. Orchestrates user message save, AI call, and response save.

**AIService**
Bedrock integration service. Handles Claude API calls with prompt compaction and error handling.

**ValidationSchemas (Joi)**
Input validation schemas for all request types.

### Frontend Components

**ChatInterface**
Main container component managing chat UI, message list, and input.

**MessageBubble**
Individual message display with user/assistant styling and timestamp.

**MessageList**
Scrollable list of messages with auto-scroll to bottom.

**MessageInput**
Text input with send button, character limit, and loading state.

**ConversationList**
Sidebar showing recent conversations with selection and new conversation button.

**chatStore (Zustand)**
State management for messages, loading states, and message operations.

**conversationStore (Zustand)**
State management for conversation list, selected conversation, and conversation operations.

**apiClient**
HTTP client with axios, auth interceptors, and typed API methods.

## Key Decisions

### Decision 1: Separate DynamoDB Tables
**Choice**: Two tables (conversations, messages) instead of single-table design

**Rationale**: 
- Simpler queries and data model
- Easier to reason about access patterns
- Clear separation of concerns
- Sufficient performance for MVP scale

**Alternatives Considered**: Single-table design with composite keys (more efficient but more complex)

**Implementation**: 
- Conversations table with GSI on userId + lastMessageAt for user conversation list
- Messages table with conversationId partition key and timestamp sort key for chronological ordering

### Decision 2: Synchronous Request-Response
**Choice**: User waits for complete AI response (no streaming)

**Rationale**:
- Simplest implementation for MVP
- Works with REST API Gateway (no WebSocket needed)
- Easier error handling and retry logic
- Sufficient UX for typical response times (< 30s)

**Alternatives Considered**: WebSocket streaming (better UX but more complex)

**Trade-offs**: Slower perceived performance but simpler architecture

### Decision 3: Bedrock Prompt Compaction
**Choice**: Use Bedrock's native server-side compaction for conversation context

**Rationale**:
- AWS-managed solution with minimal code
- Automatic context window management
- Optimizes token usage without custom logic
- Recommended by AWS documentation

**Alternatives Considered**: 
- Client-side summarization (more client logic)

### Decision 4: CORS Headers in Lambda
**Choice**: Include CORS headers in all Lambda responses

**Rationale**:
- Required for browser-based frontend to call API
- API Gateway CORS config alone is insufficient
- Must be in Lambda response for proper browser access

**Implementation**: All response helpers include Access-Control-Allow-Origin, Access-Control-Allow-Headers, Access-Control-Allow-Methods

### Decision 5: Vite for Frontend Build
**Choice**: Use Vite instead of Create React App

**Rationale**:
- Create React App is deprecated (878+ deprecated packages)
- Vite is 10-100x faster for dev and build
- Modern tooling with better DX
- Active maintenance and community support

**Implementation**: Use import.meta.env.VITE_* for environment variables (not process.env.REACT_APP_*)

### Decision 6: Lambda Deployment with Bundling
**Choice**: Use CDK bundling to include compiled code + dependencies

**Rationale**:
- Lambda needs both compiled JS and node_modules
- CDK bundling ensures consistent deployment
- Avoids manual dependency management

**Implementation**: Build TypeScript locally, copy package.json to dist, use CDK bundling to install prod dependencies
- Lambda-side summarization (custom implementation)

**Implementation**: Enable compaction flag in Bedrock API calls

### Decision 4: Fallback Error Handling
**Choice**: Return generic fallback message when Bedrock fails

**Rationale**:
- Maintains conversation flow
- Clear user feedback
- Allows user to continue chatting
- Stores error state for debugging

**Alternatives Considered**:
- Retry with exponential backoff (slower on persistent failures)
- Fail fast with error (disrupts conversation flow)

**Implementation**: Try-catch around Bedrock call, store fallback message with error metadata

### Decision 5: Load All Messages on Open
**Choice**: Fetch entire conversation history when opening a conversation

**Rationale**:
- Simplest implementation
- Works well for MVP-sized conversations (< 500 messages)
- No pagination complexity
- Single DynamoDB query

**Alternatives Considered**: 
- Cursor-based pagination (more efficient for large conversations)
- Offset-based pagination (less efficient with DynamoDB)

**Trade-offs**: May need pagination later if conversations grow large

### Decision 6: Recent Conversations Only
**Choice**: Show last 20 conversations sorted by lastMessageAt

**Rationale**:
- Fast UI rendering
- Covers 95% of user access patterns
- Efficient DynamoDB query with GSI
- Simple implementation

**Alternatives Considered**:
- Paginated list (handles many conversations but more complex)
- Search functionality (better for power users but adds complexity)

**Implementation**: DynamoDB Query on GSI with limit=20, descending sort

## Dependencies

- **Authentication**: Requires user authentication (separate feature) to identify userId for conversations
- **Infrastructure**: Requires AWS CDK setup, DynamoDB tables, API Gateway, Lambda deployment
- **Monitoring**: Follows CloudWatch logging patterns from project standards

## AWS Well-Architected Principles

**Operational Excellence**:
- Structured CloudWatch logging for all operations
- Error tracking with request IDs
- Health checks via API Gateway

**Security**:
- IAM least privilege for Lambda
- Input validation on all endpoints
- Auth required (handled by separate feature)

**Reliability**:
- Graceful degradation with fallback responses
- DynamoDB on-demand for automatic scaling
- Error boundaries in React components

**Performance Efficiency**:
- DynamoDB GSI for efficient queries
- Lambda cold start optimization
- React.memo for render optimization

**Cost Optimization**:
- Pay-per-request pricing (DynamoDB, Lambda)
- Bedrock prompt compaction reduces token costs
- Efficient queries minimize read units
