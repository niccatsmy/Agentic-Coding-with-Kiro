import { v4 as uuidv4 } from 'uuid';
import { ConversationRepository } from '../repositories/ConversationRepository';
import { IConversation, IConversationListResponse } from '../types';
import { createConversationSchema } from '../validation/schemas';

export class ConversationService {
  constructor(private readonly repository: ConversationRepository) {}

  async createConversation(userId: string, title?: string): Promise<IConversation> {
    const { error } = createConversationSchema.validate({ title });
    if (error) {
      throw new Error(`Validation error: ${error.message}`);
    }

    const now = Date.now();
    const conversation: IConversation = {
      conversationId: uuidv4(),
      userId,
      title: title || 'New Conversation',
      createdAt: now,
      lastMessageAt: now,
      messageCount: 0,
    };

    return this.repository.create(conversation);
  }

  async listConversations(userId: string, limit: number = 20): Promise<IConversationListResponse> {
    const conversations = await this.repository.listByUser(userId, limit);
    return {
      conversations,
      total: conversations.length,
    };
  }

  async getConversation(conversationId: string, userId: string): Promise<IConversation> {
    const conversation = await this.repository.get(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }
    if (conversation.userId !== userId) {
      throw new Error('Unauthorized');
    }
    return conversation;
  }
}
