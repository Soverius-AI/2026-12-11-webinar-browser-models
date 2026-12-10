import type { DebugEvent } from '../types';
import { DebugBadge } from './DebugBadge';

interface DebugEventRowProps {
  event: DebugEvent;
}

function formatTime(at: number) {
  return new Date(at).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
  } as Intl.DateTimeFormatOptions);
}

function previewText(body: string) {
  return body.replace(/\s+/g, ' ').trim() || '—';
}

export function DebugEventRow({ event }: DebugEventRowProps) {
  const timing = event.finishedAt
    ? `${Math.max(0, event.finishedAt - event.at)} ms`
    : formatTime(event.at);
  return (
    <li className={`debug-event debug-event-${event.kind}`}>
      <details>
        <summary className="debug-event-summary">
          <DebugBadge kind={event.kind}>
            {(event.kind === 'tool' || event.kind === 'register') && event.title
              ? `${event.kind} · ${event.title}`
              : undefined}
          </DebugBadge>
          <span className="debug-event-preview">
            {event.kind === 'register' ? event.meta : previewText(event.body)}
          </span>
          <span className="debug-event-time">{timing}</span>
        </summary>
        <div className="debug-event-details">
          {event.meta && <p className="debug-event-meta">{event.meta}</p>}
          <pre className="debug-event-body" tabIndex={0}>
            {event.body.trim() || '—'}
          </pre>
        </div>
      </details>
    </li>
  );
}
