# AI Chat Conversations Feature

AI-powered chat interface with AWS Bedrock Claude integration.

## Architecture

- **Frontend**: React + AWS Cloudscape + Zustand
- **Backend**: AWS Lambda (Node.js 20) + TypeScript
- **Infrastructure**: DynamoDB + API Gateway + Bedrock
- **AI Model**: Claude 3 Sonnet with prompt compaction

## Quick Start

### Prerequisites
- Node.js 20+
- AWS CLI configured
- AWS CDK CLI installed

### Installation

```bash
# Install all dependencies
npm install

# Build backend
npm run build:backend

# Build infrastructure
npm run build:infra
```

### Deployment

```bash
# Deploy to dev environment
cd implementation/infrastructure
cdk deploy --context environment=dev

# Note the API URL from outputs
```

### Frontend Development

```bash
cd implementation/frontend

# Set API URL
echo "REACT_APP_API_URL=<your-api-url>" > .env.local

# Start dev server (Vite)
npm run dev
```

## API Endpoints

### POST /conversations
Create a new conversation.

**Request:**
```json
{
  "title": "My Conversation"
}
```

**Response:**
```json
{
  "conversation": {
    "conversationId": "uuid",
    "userId": "user-id",
    "title": "My Conversation",
    "createdAt": 1234567890,
    "lastMessageAt": 1234567890,
    "messageCount": 0
  }
}
```

### GET /conversations
List user's conversations (last 20).

**Response:**
```json
{
  "conversations": [...],
  "total": 20
}
```

### POST /conversations/{id}/messages
Send a message and get AI response.

**Request:**
```json
{
  "content": "Hello, how are you?"
}
```

**Response:**
```json
{
  "userMessage": {...},
  "assistantMessage": {
    "messageId": "uuid",
    "conversationId": "uuid",
    "role": "assistant",
    "content": "I'm doing well, thank you!",
    "timestamp": 1234567890,
    "metadata": {
      "model": "claude-3-sonnet",
      "tokensUsed": 150,
      "error": false
    }
  }
}
```

### GET /conversations/{id}/messages
Get all messages in a conversation.

**Response:**
```json
{
  "messages": [...],
  "conversationId": "uuid"
}
```

## Features

- ✅ Create and manage conversations
- ✅ Send messages and receive AI responses
- ✅ Conversation history with last 20 conversations
- ✅ Message persistence in DynamoDB
- ✅ Bedrock prompt compaction for efficient token usage
- ✅ Graceful error handling with fallback responses
- ✅ Responsive UI with AWS Cloudscape Design System
- ✅ Optimistic updates for better UX

## Error Handling

When Bedrock is unavailable, the system returns a fallback message:
> "I'm currently unavailable. Please try again in a moment."

The message is stored with `metadata.error: true` for tracking.

## Development

### Backend
```bash
cd implementation/backend
npm run build:watch
npm test
```

### Frontend
```bash
cd implementation/frontend
npm run dev                # Start dev server (Vite)
npm run build              # Production build
npm test                   # Run tests (Vitest)
npm run lint               # Lint code
```

### Infrastructure
```bash
cd implementation/infrastructure
cdk diff
cdk synth
```

## Testing

Run all tests:
```bash
npm test
```

## Deployment Checklist

- [ ] Backend built (`npm run build:backend`)
- [ ] Infrastructure deployed (`cdk deploy`)
- [ ] API URL configured in frontend `.env.local`
- [ ] Frontend built (`npm run build:frontend`)
- [ ] Smoke test: create conversation, send message, verify AI response

## Troubleshooting

**Lambda timeout**: Increase timeout in CDK stack (currently 30s)

**Bedrock permissions**: Ensure Lambda IAM role has `bedrock:InvokeModel` permission

**CORS errors**: Verify API Gateway CORS configuration matches frontend origin

**DynamoDB throttling**: Tables use on-demand billing, should auto-scale

## Next Steps

- [ ] Add authentication (JWT, Cognito)
- [ ] Add message editing and deletion
- [ ] Add conversation search
- [ ] Add WebSocket for real-time streaming
- [ ] Add conversation export
