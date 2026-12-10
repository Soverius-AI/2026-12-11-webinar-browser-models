import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Conversation } from './components/Conversation';
import type { ChatMessage } from './types';

export type RunTextReply = (
  context?: NonNullable<
    Parameters<BrowserModelsAgent['runAgent']>[0]
  >['context'],
) => Promise<string>;

type TraceTurn = (
  message: ChatMessage,
  notification: boolean,
  run: RunTextReply,
) => Promise<string>;

export function useTextReplies(
  agent?: BrowserModelsAgent,
  traceTurn?: TraceTurn,
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);

  function append(role: ChatMessage['role'], content: string) {
    const entry = { id: crypto.randomUUID(), role, content };
    setMessages((current) => [...current, entry]);
    return entry;
  }

  async function send(
    text: string,
    { visible = true, notification = false } = {},
  ) {
    const user = visible
      ? append('user', text)
      : { id: crypto.randomUUID(), role: 'user' as const, content: text };
    if (!agent) return '';
    setPending(true);
    try {
      const run: RunTextReply = async (context) => {
        agent.addMessage(user);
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
        if (!answer)
          throw new Error('The model returned no response. Try again.');
        return answer;
      };
      const answer = await (traceTurn
        ? traceTurn(user, notification, run)
        : run());
      append('assistant', answer);
      return answer;
    } finally {
      setPending(false);
    }
  }

  return {
    messages,
    pending,
    send,
    addReply: (text: string) => append('assistant', text),
  };
}

interface HikeAssistantProps {
  messages: ChatMessage[];
  send(text: string): Promise<string>;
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
