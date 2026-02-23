import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { ConversationRepository } from './repositories/ConversationRepository';
import { MessageRepository } from './repositories/MessageRepository';
import { ConversationService } from './services/ConversationService';
import { ChatService } from './services/ChatService';
import { AIService } from './services/AIService';

const conversationRepo = new ConversationRepository(process.env.CONVERSATIONS_TABLE!);
const messageRepo = new MessageRepository(process.env.MESSAGES_TABLE!);
const conversationService = new ConversationService(conversationRepo);
const aiService = new AIService(process.env.BEDROCK_MODEL_ID!, process.env.AWS_REGION!);
const chatService = new ChatService(messageRepo, conversationRepo, aiService);

function getUserId(event: APIGatewayProxyEvent): string {
  // For now, use a mock userId. In production, extract from JWT
  return event.requestContext.authorizer?.claims?.sub || 'test-user-123';
}

function errorResponse(statusCode: number, error: string, message: string): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    },
    body: JSON.stringify({ error, message }),
  };
}

function successResponse(statusCode: number, data: unknown): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    },
    body: JSON.stringify(data),
  };
}

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  console.log('Event:', JSON.stringify(event, null, 2));

  const { httpMethod, path, pathParameters } = event;
  const userId = getUserId(event);

  try {
    // POST /conversations
    if (httpMethod === 'POST' && path === '/conversations') {
      const body = JSON.parse(event.body || '{}');
      const conversation = await conversationService.createConversation(userId, body.title);
      return successResponse(201, { conversation });
    }

    // GET /conversations
    if (httpMethod === 'GET' && path === '/conversations') {
      const limit = parseInt(event.queryStringParameters?.limit || '20');
      const result = await conversationService.listConversations(userId, limit);
      return successResponse(200, result);
    }

    // GET /conversations/{id}
    if (httpMethod === 'GET' && path.startsWith('/conversations/') && !path.includes('/messages')) {
      const conversationId = pathParameters?.id;
      if (!conversationId) {
        return errorResponse(400, 'BadRequest', 'Missing conversation ID');
      }
      const conversation = await conversationService.getConversation(conversationId, userId);
      return successResponse(200, conversation);
    }

    // POST /conversations/{id}/messages
    if (httpMethod === 'POST' && path.includes('/messages')) {
      const conversationId = pathParameters?.id;
      if (!conversationId) {
        return errorResponse(400, 'BadRequest', 'Missing conversation ID');
      }
      const body = JSON.parse(event.body || '{}');
      const result = await chatService.sendMessage(conversationId, userId, body.content);
      return successResponse(201, result);
    }

    // GET /conversations/{id}/messages
    if (httpMethod === 'GET' && path.includes('/messages')) {
      const conversationId = pathParameters?.id;
      if (!conversationId) {
        return errorResponse(400, 'BadRequest', 'Missing conversation ID');
      }
      const result = await chatService.getMessages(conversationId, userId);
      return successResponse(200, result);
    }

    return errorResponse(404, 'NotFound', 'Route not found');
  } catch (error: any) {
    console.error('Handler error:', error);

    if (error.message === 'Conversation not found') {
      return errorResponse(404, 'NotFound', error.message);
    }
    if (error.message === 'Unauthorized') {
      return errorResponse(403, 'Forbidden', error.message);
    }
    if (error.message.startsWith('Validation error')) {
      return errorResponse(400, 'ValidationError', error.message);
    }

    return errorResponse(500, 'InternalServerError', 'An unexpected error occurred');
  }
}
