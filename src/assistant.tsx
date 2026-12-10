import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { useEffect, useReducer, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Conversation } from './components/Conversation';
import type { ChatMessage } from './types';

export type RunTextReply = (
  context?: NonNullable<
    Parameters<BrowserModelsAgent['runAgent']>[0]
  >['context'],
) => Promise<string>;

export function useAgentMessages(agent: BrowserModelsAgent) {
  const [, refresh] = useReducer((version: number) => version + 1, 0);

  useEffect(() => {
    const subscription = agent.subscribe({
      onMessagesChanged: refresh,
      onRunInitialized: refresh,
      onRunFinalized: refresh,
    });
    refresh();
    return () => subscription.unsubscribe();
  }, [agent]);

  return agent.messages.filter(
    (entry): entry is typeof entry & ChatMessage =>
      (entry.role === 'user' ||
        (entry.role === 'assistant' && !entry.toolCalls?.length)) &&
      typeof entry.content === 'string' &&
      Boolean(entry.content.trim()) &&
      entry.metadata?.hideFromChat !== true,
  );
}

export async function sendAgentMessage(
  agent: BrowserModelsAgent,
  message: Extract<BrowserModelsAgent['messages'][number], { role: 'user' }>,
  context?: Parameters<RunTextReply>[0],
) {
  agent.addMessage(message);
  let failure: string | undefined;
  const { newMessages } = await agent.runAgent(
    { context },
    {
      onRunErrorEvent: ({ event }) => {
        failure = event.message;
      },
    },
  );
  if (failure) throw new Error(failure);

  const answer = newMessages
    .filter((entry) => entry.role === 'assistant')
    .map((entry) => entry.content?.trim())
    .filter(Boolean)
    .at(-1);
  if (!answer) throw new Error('The model returned no response. Try again.');
  return answer;
}

interface HikeAssistantProps {
  messages: ChatMessage[];
  send(text: string): void | Promise<string>;
  pending: boolean;
  disabled?: boolean;
  showComposer?: boolean;
}

export function HikeAssistant({
  messages,
  send,
  pending,
  disabled = false,
  showComposer = true,
}: HikeAssistantProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || disabled || pending) return;

    setDraft('');
    setError('');
    try {
      await send(text);
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }

  return (
    <>
      {pending && (
        <p className="status" role="status">
          Waiting for reply…
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <Conversation logRef={log} messages={messages} />
      {showComposer && (
        <form className="composer" onSubmit={submit}>
          <label>
            Message
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type a message"
              disabled={disabled || pending}
            />
          </label>
          <button type="submit" disabled={disabled || pending || !draft.trim()}>
            Send
          </button>
        </form>
      )}
    </>
  );
}
