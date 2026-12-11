import { useEffect, useState } from 'react';
import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { HikeAssistant } from '../assistant';
import { useBrowserAgent } from '../useBrowserAgent';
import { Conversation } from './Conversation';

export function BasicChat({
  createAgent,
}: {
  createAgent(): BrowserModelsAgent;
}) {
  const agent = useBrowserAgent(createAgent);
  const [controller] = useState(() => new AbortController());
  const [phase, setPhase] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [error, setError] = useState('');

  useEffect(() => () => controller.abort(), [controller]);

  async function load() {
    setPhase('loading');
    setError('');
    try {
      const { ready } = await agent.prepare({
        download: true,
        signal: controller.signal,
      });
      if (!ready) throw new Error('The chat model is unavailable.');
      setPhase('ready');
    } catch (error) {
      if (controller.signal.aborted) return;
      setPhase('idle');
      setError(error instanceof Error ? error.message : String(error));
    }
  }

  async function send(content: string) {
    if (agent.isRunning) return;
    setError('');
    agent.addMessage({ id: crypto.randomUUID(), role: 'user', content });
    try {
      await agent.runAgent(undefined, {
        onRunErrorEvent: ({ event }) => setError(event.message),
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <section className="card chat-panel" aria-label="Chat">
      <div className="assistant-heading">
        <h2>Hike chat</h2>
      </div>
      {phase !== 'ready' && (
        <button
          type="button"
          className="primary-action"
          disabled={phase === 'loading'}
          onClick={load}
        >
          Load chat model
        </button>
      )}
      {phase === 'loading' && (
        <p className="status" role="status">
          Loading the on-device model…
        </p>
      )}
      {agent.isRunning && (
        <p className="status" role="status">
          Waiting for reply…
        </p>
      )}
      {error && (
        <p className="status" role="alert">
          {error}
        </p>
      )}
      <Conversation agent={agent} />
      <HikeAssistant
        disabled={phase === 'loading' || agent.isRunning}
        send={phase === 'ready' ? send : undefined}
      />
    </section>
  );
}
