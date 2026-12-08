import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type { ChatMessage, FormState, RegistrationFields } from './types';

export interface HikeModelOptions {
  readState(): FormState;
  applyFormUpdate(
    values: Partial<RegistrationFields>,
  ): FormState | { error: string };
}

const instructions = `You are the guided hike assistant. Your replies should be short. Discuss the hikes freely.
The Scenic valley walk is an easy trail with meadow and mountain views. The Summit ascent is more demanding. For this demo, summit hikers must be 18 on the hike date and provide proof of mountain skills training. Minors on the valley walk need guardian approval. Do not invent route details.`;

type ModelMessages = Parameters<BrowserModelsAgent['setMessages']>[0];

async function ask(agent: BrowserModelsAgent, messages: ModelMessages) {
  agent.setMessages(messages);
  let reply = '';
  let failure: Error | undefined;
  await agent.runAgent(
    {},
    {
      onEvent: ({ event }) => {
        if (event.type === 'RUN_ERROR')
          failure = new Error(
            typeof event.message === 'string'
              ? event.message
              : 'The model run failed.',
          );
        if (event.type === 'TEXT_MESSAGE_START') reply = '';
        if (event.type === 'TEXT_MESSAGE_CONTENT') reply += event.delta;
      },
    },
  );
  if (failure) throw failure;
  if (!reply.trim())
    throw new Error('The model returned no response. Try again.');
  return reply.trim();
}

export function message<Role extends 'system' | 'assistant' | 'user', Content>(
  role: Role,
  content: Content,
) {
  return { id: crypto.randomUUID(), role, content };
}

export function createHikeModel({ readState }: HikeModelOptions) {
  let chatAgent: BrowserModelsAgent | undefined;

  async function prepare(current: BrowserModelsAgent, signal: AbortSignal) {
    const result = await current.prepare({
      download: true,
      signal,
    });
    if (!result.ready) throw new Error('The browser model could not start.');
  }

  function prepareChat(signal: AbortSignal) {
    chatAgent ??= new BrowserModelsAgent({
      runtimes: [promptApiRuntime()],
      compaction: false,
    });
    return prepare(chatAgent, signal);
  }

  async function reply(
    userMessage: ChatMessage,
    history: ChatMessage[],
    signal: AbortSignal,
  ) {
    signal.throwIfAborted();
    if (!chatAgent) throw new Error('The chat model is unavailable.');
    return ask(chatAgent, [
      message(
        'system',
        `${instructions}\nCurrent form: ${JSON.stringify(readState())}`,
      ),
      ...history.slice(-10),
      userMessage,
    ]);
  }

  async function unload() {
    await chatAgent?.unload();
  }

  return { prepareChat, reply, unload };
}
