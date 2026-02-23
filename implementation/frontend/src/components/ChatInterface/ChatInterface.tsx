import React from 'react';
import { AppLayout, ContentLayout, Header } from '@cloudscape-design/components';
import { ConversationList } from '../ConversationList/ConversationList';
import { MessageList } from '../MessageList/MessageList';
import { MessageInput } from '../MessageInput/MessageInput';
import { useConversationStore } from '../../stores/conversationStore';

export const ChatInterface: React.FC = () => {
  const { selectedConversationId } = useConversationStore();

  return (
    <AppLayout
      navigation={<ConversationList />}
      content={
        <ContentLayout
          header={
            <Header variant="h1">
              {selectedConversationId ? 'Chat' : 'Select or create a conversation'}
            </Header>
          }
        >
          {selectedConversationId ? (
            <>
              <MessageList />
              <MessageInput />
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '48px', color: '#666' }}>
              Select a conversation from the sidebar or create a new one to start chatting.
            </div>
          )}
        </ContentLayout>
      }
      navigationWidth={280}
      toolsHide
    />
  );
};
