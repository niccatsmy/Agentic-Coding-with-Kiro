import { create } from 'zustand';
import { IMessage } from '../types';
import { apiClient } from '../api/client';

interface ChatStore {
  messages: IMessage[];
  loading: boolean;
  sendingMessage: boolean;
  error: string | null;
  
  loadMessages: (conversationId: string) => Promise<void>;
  sendMessage: (conversationId: string, content: string) => Promise<void>;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  loading: false,
  sendingMessage: false,
  error: null,

  loadMessages: async (conversationId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await apiClient.getMessages(conversationId);
      set({ messages: response.messages, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  sendMessage: async (conversationId: string, content: string) => {
    set({ sendingMessage: true, error: null });
    
    // Optimistic update - add user message immediately
    const tempUserMessage: IMessage = {
      messageId: 'temp-' + Date.now(),
      conversationId,
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    set((state) => ({ messages: [...state.messages, tempUserMessage] }));

    try {
      const response = await apiClient.sendMessage(conversationId, { content });
      
      // Replace temp message with real messages
      set((state) => ({
        messages: [
          ...state.messages.filter(m => m.messageId !== tempUserMessage.messageId),
          response.userMessage,
          response.assistantMessage,
        ],
        sendingMessage: false,
      }));
    } catch (error: any) {
      // Remove temp message on error
      set((state) => ({
        messages: state.messages.filter(m => m.messageId !== tempUserMessage.messageId),
        error: error.message,
        sendingMessage: false,
      }));
    }
  },

  clearMessages: () => {
    set({ messages: [], error: null });
  },
}));
