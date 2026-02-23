import React from 'react';
import { Container, Box } from '@cloudscape-design/components';
import { IMessage } from '../../types';
import './MessageBubble.css';

interface MessageBubbleProps {
  message: IMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = React.memo(({ message }) => {
  const isUser = message.role === 'user';
  const isError = message.metadata?.error;
  
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <Box
      padding="s"
      className={`message-bubble ${isUser ? 'user-message' : 'assistant-message'}`}
    >
      <Container>
        <div className="message-content">{message.content}</div>
        <div className="message-meta">
          <span className="message-time">{formatTime(message.timestamp)}</span>
          {isError && <span className="error-indicator"> ⚠ Error response</span>}
        </div>
      </Container>
    </Box>
  );
});

MessageBubble.displayName = 'MessageBubble';
