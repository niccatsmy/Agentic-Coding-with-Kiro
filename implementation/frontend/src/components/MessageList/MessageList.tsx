import React, { useEffect, useRef } from 'react';
import { Container, Box, Spinner } from '@cloudscape-design/components';
import { MessageBubble } from '../MessageBubble/MessageBubble';
import { useChatStore } from '../../stores/chatStore';
import './MessageList.css';

export const MessageList: React.FC = () => {
  const { messages, loading, sendingMessage } = useChatStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) {
    return (
      <Box textAlign="center" padding="xxl">
        <Spinner size="large" />
      </Box>
    );
  }

  if (messages.length === 0) {
    return (
      <Box textAlign="center" padding="xxl" color="text-body-secondary">
        Start the conversation by sending a message below.
      </Box>
    );
  }

  return (
    <Container>
      <div className="message-list">
        {messages.map((message) => (
          <MessageBubble key={message.messageId} message={message} />
        ))}
        {sendingMessage && (
          <Box padding="s" color="text-body-secondary">
            <em>AI is typing...</em>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </div>
    </Container>
  );
};
