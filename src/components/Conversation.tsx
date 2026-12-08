import type { Ref } from 'react';
import type { ChatMessage } from '../types';

interface ConversationProps {
  prompt?: string;
  messages: ChatMessage[];
  logRef: Ref<HTMLDivElement>;
}

export function Conversation({ prompt, messages, logRef }: ConversationProps) {
  return (
    <div
      className="conversation"
      role="log"
      aria-label="Conversation"
      ref={logRef}
    >
      {prompt && (
        <p className="bubble form-prompt">
          <strong>Assistant</strong>
          {prompt}
        </p>
      )}
      {messages.map((item) => (
        <p key={item.id} className={`bubble ${item.role}`}>
          <strong>{item.role === 'user' ? 'You' : 'Assistant'}</strong>
          {item.content}
        </p>
      ))}
    </div>
  );
}
