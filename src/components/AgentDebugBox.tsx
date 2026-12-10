import type { AgentDebugInfo } from '../types';
import { DebugEventRow } from './DebugEventRow';

export function AgentDebugBox({
  agent,
  expanded,
}: {
  agent: AgentDebugInfo;
  expanded: boolean;
}) {
  const status = agent.error
    ? 'Failed'
    : agent.active
      ? agent.ready
        ? 'Running'
        : 'Preparing'
      : agent.events.length
        ? 'Finished'
        : 'Ready';

  return (
    <details className="debug-box" open={expanded}>
      <summary className="debug-box-heading">
        <strong>{agent.label}</strong>
        <span className="debug-status">{status}</span>
      </summary>
      <div className="debug-box-content">
        {agent.error && <p className="debug-error">{agent.error}</p>}
        {(agent.engineId || agent.promptTokens !== undefined) && (
          <p className="debug-empty">
            {agent.engineId === 'sample' ? 'Sample data' : agent.engineId}
            {agent.promptTokens !== undefined &&
              ` · ~${agent.promptTokens} input tokens`}
          </p>
        )}
        <ol className="debug-events">
          {agent.events.map((event) => (
            <DebugEventRow key={event.id} event={event} />
          ))}
        </ol>
      </div>
    </details>
  );
}
