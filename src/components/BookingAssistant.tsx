import type { ReactNode } from 'react';
import { HikeAssistant } from '../assistant';
import { useBookingChat } from '../useBookingChat';
import type { BookingChat, BookingChatOptions } from '../useBookingChat';
import { Conversation } from './Conversation';
import { RouteSuggestions } from './RouteSuggestions';

interface BookingAssistantProps extends BookingChatOptions {
  children?: (chat: BookingChat) => ReactNode;
}

export function BookingAssistant({
  children,
  ...options
}: BookingAssistantProps) {
  const chat = useBookingChat(options);
  const {
    agent,
    disabled,
    hasTools,
    load,
    pending,
    ready,
    selectRoute,
    sendText,
    status,
  } = chat.assistant;

  return (
    <>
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
        <HikeAssistant
          disabled={disabled}
          send={ready ? sendText : undefined}
        />
      </section>
      {children?.(chat)}
    </>
  );
}
