import { HikeAssistant } from '../assistant';

export function StarterChat() {
  return (
    <section className="card chat-panel" aria-label="Chat">
      <div className="assistant-heading">
        <h2>Hike chat</h2>
      </div>
      <HikeAssistant />
    </section>
  );
}
