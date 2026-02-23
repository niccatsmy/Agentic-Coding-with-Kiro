import React, { useEffect } from 'react';
import { SideNavigation, Button, Box } from '@cloudscape-design/components';
import { useConversationStore } from '../../stores/conversationStore';
import { useChatStore } from '../../stores/chatStore';

export const ConversationList: React.FC = () => {
  const { conversations, selectedConversationId, loading, loadConversations, createConversation, selectConversation } =
    useConversationStore();
  const { loadMessages, clearMessages } = useChatStore();

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleSelectConversation = (conversationId: string) => {
    selectConversation(conversationId);
    loadMessages(conversationId);
  };

  const handleNewConversation = async () => {
    await createConversation();
    clearMessages();
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div>
      <Box padding="m">
        <Button onClick={handleNewConversation} variant="primary" fullWidth loading={loading}>
          New Conversation
        </Button>
      </Box>
      
      {conversations.length === 0 && !loading && (
        <Box padding="m" color="text-body-secondary" textAlign="center">
          No conversations yet
        </Box>
      )}

      <SideNavigation
        activeHref={selectedConversationId || ''}
        items={conversations.map((conv) => ({
          type: 'link',
          text: conv.title,
          href: conv.conversationId,
          info: formatTime(conv.lastMessageAt),
        }))}
        onFollow={(event) => {
          event.preventDefault();
          handleSelectConversation(event.detail.href);
        }}
      />
    </div>
  );
};
