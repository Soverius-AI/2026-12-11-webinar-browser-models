import type { FormEvent } from 'react';
import type { ChatMessage, Route } from './types';
import { useEffect, useRef, useState } from 'react';
import { createHikeModel, message } from './hikeModel';
import type { HikeModelOptions } from './hikeModel';
import { Conversation } from './components/Conversation';
import { RouteSuggestions } from './components/RouteSuggestions';

const greeting = `Hi! I'm your hike assistant. I can explain the routes, help you compare them, and fill in the registration when you’re ready to book. What would you like to know?`;

interface HikeAssistantProps extends HikeModelOptions {
  showRouteSuggestions: boolean;
  chooseRoute(route: Route): void;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function HikeAssistant({
  readState,
  applyFormUpdate,
  showRouteSuggestions,
  chooseRoute,
}: HikeAssistantProps) {
  const [model] = useState(() =>
    createHikeModel({ readState, applyFormUpdate }),
  );
  const lifetime = useRef(new AbortController());
  const transcript = useRef<ChatMessage[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const log = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    model.registerTools(controller.signal);
    return () => {
      controller.abort();
      void model.unload().catch(() => {});
    };
  }, [model]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  async function activate() {
    setBusy(true);
    setStatus('Loading the on-device model…');
    try {
      await model.prepareChat(lifetime.current.signal);
      setReady(true);
      setStatus('');
    } catch (error) {
      setStatus(`Could not start the assistant. ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function respond(text: string) {
    const userMessage = message('user', text);
    setMessages([...transcript.current, userMessage]);
    try {
      const answer = await model.reply(
        userMessage,
        transcript.current,
        lifetime.current.signal,
      );
      transcript.current = [
        ...transcript.current,
        userMessage,
        message('assistant', answer),
      ];
      setMessages(transcript.current);
    } catch (error) {
      setMessages(transcript.current);
      setDraft(text);
      throw error;
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !ready || busy) return;
    setDraft('');
    setBusy(true);
    setStatus('');
    try {
      await respond(text);
    } catch (error) {
      setStatus(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card chat-panel" aria-label="Assistant">
      <div className="assistant-heading">
        <span aria-hidden="true">✦</span>
        <h2>Hike assistant</h2>
      </div>
      {status && (
        <p className="status" role="status">
          {status}
        </p>
      )}
      <Conversation
        prompt={messages.length ? undefined : greeting}
        logRef={log}
        messages={messages}
      />
      {showRouteSuggestions && <RouteSuggestions chooseRoute={chooseRoute} />}
      {ready ? (
        <form className="composer" onSubmit={send}>
          <label>
            Message{' '}
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type a message"
            />
          </label>
          <button type="submit" disabled={busy || !draft.trim()}>
            Send
          </button>
        </form>
      ) : (
        <button type="button" disabled={busy} onClick={() => activate()}>
          Start text chat
        </button>
      )}
    </section>
  );
}
