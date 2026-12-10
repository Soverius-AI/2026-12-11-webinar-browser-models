import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { ChatMessage } from '../types';
import { Conversation } from './Conversation';

export function StarterChat() {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;

    const entry: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    };
    setMessages((current) => [...current, entry]);
    setDraft('');
  }

  return (
    <section className="card chat-panel" aria-label="Chat">
      <div className="assistant-heading">
        <h2>Hike chat</h2>
      </div>
      <Conversation logRef={log} messages={messages} />
      <form className="composer" onSubmit={send}>
        <label>
          Message
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Type a message"
          />
        </label>
        <button type="submit" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
