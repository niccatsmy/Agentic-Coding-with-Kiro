import axios, { AxiosInstance } from 'axios';
import {
  IConversation,
  ICreateConversationRequest,
  ICreateConversationResponse,
  IConversationListResponse,
  ICreateMessageRequest,
  ICreateMessageResponse,
  IMessageListResponse,
} from '../types';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Auth interceptor (will add JWT token when auth is implemented)
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Error interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  async createConversation(request: ICreateConversationRequest): Promise<IConversation> {
    const response = await this.client.post<ICreateConversationResponse>('/conversations', request);
    return response.data.conversation;
  }

  async listConversations(limit: number = 20): Promise<IConversationListResponse> {
    const response = await this.client.get<IConversationListResponse>('/conversations', {
      params: { limit },
    });
    return response.data;
  }

  async getConversation(conversationId: string): Promise<IConversation> {
    const response = await this.client.get<IConversation>(`/conversations/${conversationId}`);
    return response.data;
  }

  async sendMessage(conversationId: string, request: ICreateMessageRequest): Promise<ICreateMessageResponse> {
    const response = await this.client.post<ICreateMessageResponse>(
      `/conversations/${conversationId}/messages`,
      request
    );
    return response.data;
  }

  async getMessages(conversationId: string): Promise<IMessageListResponse> {
    const response = await this.client.get<IMessageListResponse>(`/conversations/${conversationId}/messages`);
    return response.data;
  }
}

export const apiClient = new ApiClient();
