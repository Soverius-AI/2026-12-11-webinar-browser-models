import { HikeAssistant } from '../assistant';
import type { BookingChat } from '../useBookingChat';
import { Conversation } from './Conversation';
import { RouteSuggestions } from './RouteSuggestions';

export function BookingAssistant({
  agent,
  disabled,
  hasTools,
  load,
  pending,
  ready,
  selectRoute,
  sendText,
  status,
}: BookingChat['assistant']) {
  return (
    <section className="card chat-panel" aria-label="Assistant">
      <div className="assistant-heading">
        <span aria-hidden="true">✦</span>
        <h2>Hike assistant</h2>
      </div>
      {!ready && (
        <button
          type="button"
          className="primary-action"
          disabled={disabled}
          onClick={load}
        >
          Load chat model
        </button>
      )}
      {ready && hasTools && (
        <RouteSuggestions chooseRoute={selectRoute} disabled={disabled} />
      )}
      {status && (
        <p className="status" role="status">
          {status}
        </p>
      )}
      {pending && (
        <p className="status" role="status">
          Waiting for reply…
        </p>
      )}
      <Conversation agent={agent} />
      {ready && <HikeAssistant disabled={disabled} send={sendText} />}
    </section>
  );
}
