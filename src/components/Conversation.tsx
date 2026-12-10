import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { useEffect, useRef } from 'react';

export function Conversation({ agent }: { agent: BrowserModelsAgent }) {
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  });

  return (
    <div
      className="conversation"
      role="log"
      aria-label="Conversation"
      ref={log}
    >
      {agent.messages.map((message) => {
        if (
          (message.role !== 'user' && message.role !== 'assistant') ||
          typeof message.content !== 'string' ||
          !message.content.trim() ||
          message.metadata?.hideFromChat ||
          (message.role === 'assistant' && message.toolCalls?.length)
        )
          return null;

        return (
          <p key={message.id} className={`bubble ${message.role}`}>
            <strong>{message.role === 'user' ? 'You' : 'Assistant'}</strong>
            {message.content}
          </p>
        );
      })}
    </div>
  );
}
