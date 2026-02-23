import React, { useState } from 'react';
import { Input, Button, Box, FormField } from '@cloudscape-design/components';
import { useChatStore } from '../../stores/chatStore';
import { useConversationStore } from '../../stores/conversationStore';

export const MessageInput: React.FC = () => {
  const [content, setContent] = useState('');
  const { sendMessage, sendingMessage } = useChatStore();
  const { selectedConversationId } = useConversationStore();

  const handleSend = async () => {
    if (!content.trim() || !selectedConversationId || sendingMessage) return;

    await sendMessage(selectedConversationId, content);
    setContent('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const charCount = content.length;
  const maxChars = 4000;
  const isOverLimit = charCount > maxChars;

  return (
    <Box padding="m">
      <FormField
        description={`${charCount}/${maxChars} characters`}
        errorText={isOverLimit ? 'Message exceeds maximum length' : undefined}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          <Input
            value={content}
            onChange={({ detail }) => setContent(detail.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type your message..."
            disabled={sendingMessage || !selectedConversationId}
            type="text"
          />
          <Button
            onClick={handleSend}
            disabled={!content.trim() || sendingMessage || !selectedConversationId || isOverLimit}
            variant="primary"
            loading={sendingMessage}
          >
            Send
          </Button>
        </div>
      </FormField>
    </Box>
  );
};
