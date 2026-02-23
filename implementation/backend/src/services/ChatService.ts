import { v4 as uuidv4 } from 'uuid';
import { MessageRepository } from '../repositories/MessageRepository';
import { ConversationRepository } from '../repositories/ConversationRepository';
import { AIService } from './AIService';
import { IMessage, ICreateMessageResponse, IMessageListResponse } from '../types';
import { createMessageSchema } from '../validation/schemas';

export class ChatService {
  constructor(
    private readonly messageRepo: MessageRepository,
    private readonly conversationRepo: ConversationRepository,
    private readonly aiService: AIService
  ) {}

  async sendMessage(conversationId: string, userId: string, content: string): Promise<ICreateMessageResponse> {
    const { error } = createMessageSchema.validate({ content });
    if (error) {
      throw new Error(`Validation error: ${error.message}`);
    }

    const conversation = await this.conversationRepo.get(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }
    if (conversation.userId !== userId) {
      throw new Error('Unauthorized');
    }

    const now = Date.now();

    // Create user message
    const userMessage: IMessage = {
      messageId: uuidv4(),
      conversationId,
      role: 'user',
      content,
      timestamp: now,
    };

    // Get conversation history
    const history = await this.messageRepo.listByConversation(conversationId);

    // Generate AI response
    const aiResponse = await this.aiService.generateResponse(history, content);

    // Create assistant message
    const assistantMessage: IMessage = {
      messageId: uuidv4(),
      conversationId,
      role: 'assistant',
      content: aiResponse.content,
      timestamp: now + 1,
      metadata: {
        model: 'claude-3-sonnet',
        tokensUsed: aiResponse.tokensUsed,
        error: aiResponse.error,
      },
    };

    // Save both messages
    await this.messageRepo.createBatch([userMessage, assistantMessage]);

    // Update conversation
    await this.conversationRepo.updateLastMessage(conversationId, assistantMessage.timestamp);

    return { userMessage, assistantMessage };
  }

  async getMessages(conversationId: string, userId: string): Promise<IMessageListResponse> {
    const conversation = await this.conversationRepo.get(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }
    if (conversation.userId !== userId) {
      throw new Error('Unauthorized');
    }

    const messages = await this.messageRepo.listByConversation(conversationId);
    return { messages, conversationId };
  }
}
