import { HikeAssistant } from '../assistant';
import type { BookingChat } from '../useBookingChat';
import { Conversation } from './Conversation';
import { RouteSuggestions } from './RouteSuggestions';

type BookingAssistantProps = Pick<
  BookingChat,
  | 'agent'
  | 'disabled'
  | 'hasTools'
  | 'load'
  | 'pending'
  | 'ready'
  | 'selectRoute'
  | 'sendText'
  | 'status'
>;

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
}: BookingAssistantProps) {
  const engineId = ready ? agent.engine().id : undefined;
  const runtime =
    engineId === 'prompt-api'
      ? 'Prompt API'
      : engineId?.startsWith('web-llm:')
        ? 'WebLLM'
        : engineId;

  return (
    <section className="card chat-panel" aria-label="Assistant">
      <div className="assistant-heading">
        <span aria-hidden="true">✦</span>
        <h2>Hike assistant</h2>
        {runtime && <small className="runtime-label">{runtime}</small>}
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
