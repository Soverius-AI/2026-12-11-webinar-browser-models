import type { HikeDebugState } from '../types';
import { AgentDebugBox } from './AgentDebugBox';
import { DebugEventRow } from './DebugEventRow';

export function AgentDebugPanel({ debug }: { debug: HikeDebugState }) {
  const registry = debug.agents.find((entry) => entry.kind === 'tools');
  const traces = debug.agents
    .filter((entry) => entry.kind !== 'tools')
    .reverse();
  const booking = traces.find((entry) => entry.kind === 'chat');
  const modelStatus = booking?.ready
    ? 'Booking model ready'
    : booking?.error
      ? 'Booking model unavailable'
      : booking?.active
        ? 'Preparing booking model…'
        : 'Booking model not loaded';

  return (
    <section className="debug-panel" aria-label="Debugger">
      <header className="debug-panel-heading">
        <h2>Debugger</h2>
        <span className="debug-status" role="status">
          {modelStatus}
        </span>
      </header>
      {traces.length === 0 && (
        <p className="debug-empty">
          Model requests and tool calls appear here.
        </p>
      )}
      <div className="debug-grid">
        {traces.map((trace, index) => (
          <AgentDebugBox key={trace.id} agent={trace} expanded={index === 0} />
        ))}
      </div>
      {registry && (
        <details className="debug-registry">
          <summary>Tool registration</summary>
          <p className="debug-empty">
            WebMCP tools register when the page opens. Local tools attach when
            the booking agent is created.
          </p>
          <ol className="debug-events">
            {registry.events.map((event) => (
              <DebugEventRow key={event.id} event={event} />
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
