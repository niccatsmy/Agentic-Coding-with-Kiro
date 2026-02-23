import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { IConversation } from '../types';

export class ConversationRepository {
  private readonly client: DynamoDBDocumentClient;
  private readonly tableName: string;

  constructor(tableName: string) {
    const dynamoClient = new DynamoDBClient({
      maxAttempts: 3,
    });
    this.client = DynamoDBDocumentClient.from(dynamoClient);
    this.tableName = tableName;
  }

  async create(conversation: IConversation): Promise<IConversation> {
    await this.client.send(new PutCommand({
      TableName: this.tableName,
      Item: conversation,
    }));
    return conversation;
  }

  async get(conversationId: string): Promise<IConversation | null> {
    const result = await this.client.send(new GetCommand({
      TableName: this.tableName,
      Key: {
        conversationId: conversationId,
      },
    }));
    return result.Item as IConversation || null;
  }

  async listByUser(userId: string, limit: number = 20): Promise<IConversation[]> {
    const result = await this.client.send(new QueryCommand({
      TableName: this.tableName,
      IndexName: 'UserConversationsIndex',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false,
      Limit: limit,
    }));
    return (result.Items as IConversation[]) || [];
  }

  async updateLastMessage(conversationId: string, timestamp: number): Promise<void> {
    await this.client.send(new UpdateCommand({
      TableName: this.tableName,
      Key: {
        conversationId: conversationId,
      },
      UpdateExpression: 'SET lastMessageAt = :timestamp, messageCount = messageCount + :inc',
      ExpressionAttributeValues: {
        ':timestamp': timestamp,
        ':inc': 1,
      },
    }));
  }
}
