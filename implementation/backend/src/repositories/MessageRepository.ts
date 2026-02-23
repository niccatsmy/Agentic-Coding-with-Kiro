import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import { IMessage } from '../types';

export class MessageRepository {
  private readonly client: DynamoDBDocumentClient;
  private readonly tableName: string;

  constructor(tableName: string) {
    const dynamoClient = new DynamoDBClient({
      maxAttempts: 3,
    });
    this.client = DynamoDBDocumentClient.from(dynamoClient);
    this.tableName = tableName;
  }

  async create(message: IMessage): Promise<IMessage> {
    await this.client.send(new PutCommand({
      TableName: this.tableName,
      Item: message,
    }));
    return message;
  }

  async createBatch(messages: IMessage[]): Promise<void> {
    await this.client.send(new BatchWriteCommand({
      RequestItems: {
        [this.tableName]: messages.map(msg => ({
          PutRequest: { Item: msg },
        })),
      },
    }));
  }

  async listByConversation(conversationId: string): Promise<IMessage[]> {
    const result = await this.client.send(new QueryCommand({
      TableName: this.tableName,
      KeyConditionExpression: 'conversationId = :conversationId',
      ExpressionAttributeValues: {
        ':conversationId': conversationId,
      },
      ScanIndexForward: true,
    }));
    return (result.Items as IMessage[]) || [];
  }
}
