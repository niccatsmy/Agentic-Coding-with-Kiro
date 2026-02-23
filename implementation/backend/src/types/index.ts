export interface IConversation {
  conversationId: string;
  userId: string;
  title: string;
  createdAt: number;
  lastMessageAt: number;
  messageCount: number;
}

export interface IMessage {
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

export interface ICreateConversationRequest {
  title?: string;
}

export interface ICreateConversationResponse {
  conversation: IConversation;
}

export interface IConversationListResponse {
  conversations: IConversation[];
  total: number;
}

export interface ICreateMessageRequest {
  content: string;
}

export interface ICreateMessageResponse {
  userMessage: IMessage;
  assistantMessage: IMessage;
}

export interface IMessageListResponse {
  messages: IMessage[];
  conversationId: string;
}

export interface IErrorResponse {
  error: string;
  message: string;
  details?: Record<string, unknown>;
}
