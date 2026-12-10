import { HikeAssistant, useTextReplies } from '../assistant';

export function StarterChat() {
  const { messages, pending, send } = useTextReplies();

  return (
    <section className="card chat-panel" aria-label="Chat">
      <div className="assistant-heading">
        <h2>Hike chat</h2>
      </div>
      <HikeAssistant messages={messages} pending={pending} send={send} />
    </section>
  );
}
