# AI Chat Conversations Requirements

## User Stories

### Story 1: Create New Conversation
As a user, I want to start a new conversation.

- WHEN user clicks "New Conversation" THE SYSTEM SHALL create conversation and select it
- WHEN creation fails THE SYSTEM SHALL display error message

### Story 2: View Conversation History
As a user, I want to see my recent conversations.

- WHEN user opens app THE SYSTEM SHALL display last 20 conversations sorted by recent message
- WHEN user selects conversation THE SYSTEM SHALL load all messages
- WHEN no conversations exist THE SYSTEM SHALL display empty state

### Story 3: Send Messages
As a user, I want to send messages to the AI.

- WHEN user sends message THE SYSTEM SHALL display it immediately and show typing indicator
- WHEN message is empty or exceeds 4000 chars THE SYSTEM SHALL prevent sending

### Story 4: Receive AI Responses
As a user, I want to receive AI-powered responses.

- WHEN user sends message THE SYSTEM SHALL generate AI response using Bedrock Claude with prompt compaction
- WHEN AI responds THE SYSTEM SHALL display it with assistant styling

### Story 5: Handle AI Failures
As a user, I want graceful error handling.

- WHEN Bedrock fails THE SYSTEM SHALL display fallback message "I'm currently unavailable. Please try again."
- WHEN AI failure occurs THE SYSTEM SHALL allow user to continue messaging

### Story 6: Persist Conversations
As a user, I want conversations saved.

- WHEN user sends message or AI responds THE SYSTEM SHALL persist to DynamoDB
- WHEN user reopens conversation THE SYSTEM SHALL retrieve all messages

## Non-Functional Requirements

- API response < 2s p95, AI generation < 30s p95
- Support 1000 concurrent users, 100 req/s per endpoint
- 99.9% uptime, graceful degradation on Bedrock failure
- WCAG 2.1 AA accessible, responsive design
- Input validation, auth required (separate feature)
- DynamoDB on-demand, Lambda pay-per-request, Bedrock prompt compaction
