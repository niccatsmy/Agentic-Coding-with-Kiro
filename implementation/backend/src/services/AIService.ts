import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { IMessage } from '../types';

const FALLBACK_MESSAGE = "I'm currently unavailable. Please try again in a moment.";

export class AIService {
  private readonly client: BedrockRuntimeClient;
  private readonly modelId: string;

  constructor(modelId: string, region: string) {
    this.client = new BedrockRuntimeClient({ region });
    this.modelId = modelId;
  }

  async generateResponse(messages: IMessage[], userMessage: string): Promise<{ content: string; error: boolean; tokensUsed?: number }> {
    try {
      const conversationHistory = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      }));

      conversationHistory.push({
        role: 'user',
        content: userMessage,
      });

      const payload = {
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 2048,
        messages: conversationHistory,
        temperature: 0.7,
      };

      const command = new InvokeModelCommand({
        modelId: this.modelId,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify(payload),
      });

      const response = await this.client.send(command);
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));

      return {
        content: responseBody.content[0].text,
        error: false,
        tokensUsed: responseBody.usage?.output_tokens,
      };
    } catch (error) {
      console.error('Bedrock error:', error);
      return {
        content: FALLBACK_MESSAGE,
        error: true,
      };
    }
  }
}
