import { create } from 'zustand';
import { IConversation } from '../types';
import { apiClient } from '../api/client';

interface ConversationStore {
  conversations: IConversation[];
  selectedConversationId: string | null;
  loading: boolean;
  error: string | null;
  
  loadConversations: () => Promise<void>;
  createConversation: (title?: string) => Promise<void>;
  selectConversation: (conversationId: string) => void;
}

export const useConversationStore = create<ConversationStore>((set, get) => ({
  conversations: [],
  selectedConversationId: null,
  loading: false,
  error: null,

  loadConversations: async () => {
    set({ loading: true, error: null });
    try {
      const response = await apiClient.listConversations(20);
      set({ conversations: response.conversations, loading: false });
    } catch (error: any) {
      console.error('Failed to load conversations:', error);
      set({ error: error.message || 'Failed to load conversations', loading: false });
    }
  },

  createConversation: async (title?: string) => {
    set({ loading: true, error: null });
    try {
      const conversation = await apiClient.createConversation({ title });
      set((state) => ({
        conversations: [conversation, ...state.conversations],
        selectedConversationId: conversation.conversationId,
        loading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  selectConversation: (conversationId: string) => {
    set({ selectedConversationId: conversationId });
  },
}));
