import { useState } from 'react';
import { HikeAssistant } from '../assistant';
import type { ChatMessage } from '../types';

export function StarterChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  function send(content: string) {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    };
    setMessages((current) => [...current, message]);
  }

  return (
    <section className="card chat-panel" aria-label="Chat">
      <div className="assistant-heading">
        <h2>Hike chat</h2>
      </div>
      <HikeAssistant messages={messages} pending={false} send={send} />
    </section>
  );
}
