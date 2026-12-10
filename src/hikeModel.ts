import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type { LocalTool } from '@soverius-ai/browser-models';
import { z } from 'zod';
import type {
  AgentDebugInfo,
  ChatMessage,
  DebugBadgeKind,
  DebugEvent,
  FormState,
  FormToolResult,
  FormUpdateTool,
  HikeDebugState,
  PassportFields,
  RegistrationFields,
} from './types';

interface PromptSetup {
  runtime(): ReturnType<typeof promptApiRuntime>;
  prompt: string;
}

export interface HikeModelSetup {
  chat?: PromptSetup;
  tools?(available: { updateHike: LocalTool; getForm: LocalTool }): LocalTool[];
  passport?: PromptSetup;
  voice?: PromptSetup;
}

export interface HikeModelOptions {
  readState(): FormState;
  applyFormUpdate(
    values: Partial<RegistrationFields>,
  ): FormState | { error: string };
  applyPassportData(fields: PassportFields): FormState;
  setup?: HikeModelSetup;
  onDebugChange?(debug: HikeDebugState): void;
}

type AgentKind = 'chat' | 'speech' | 'passport' | 'tools';

const agentLabels: Record<AgentKind, string> = {
  chat: 'Chat agent',
  speech: 'Speech agent',
  passport: 'Passport agent',
  tools: 'Tool registry',
};

const editableFields = {
  givenName: { type: 'string' },
  surname: { type: 'string' },
  birthDate: {
    type: 'string',
    description:
      'Only if the user gave a birth date. YYYY-MM-DD after converting spoken dates.',
  },
  hikeDate: {
    type: 'string',
    description:
      'Only if the user gave a hike date. YYYY-MM-DD after converting spoken dates.',
  },
  route: { type: 'string', enum: ['valley', 'summit'] },
  phone: { type: 'string', description: 'Emergency phone' },
  guardianName: { type: 'string' },
};

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-'))
    return false;
  const date = new Date(value);
  return (
    !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}

function patchArgs(args: unknown) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return {};
  return Object.fromEntries(
    Object.entries(args as Record<string, unknown>).filter(
      ([, value]) => typeof value === 'string' && value.trim().length > 0,
    ),
  );
}

const textField = z.string().trim().max(200);
const dateField = textField.refine(validDate, {
  message: 'Dates must be YYYY-MM-DD.',
});
const updateHikeArgs = z
  .object({
    givenName: textField,
    surname: textField,
    birthDate: dateField,
    hikeDate: dateField,
    route: z.enum(['valley', 'summit'], {
      errorMap: () => ({ message: 'Choose valley or summit.' }),
    }),
    phone: textField,
    guardianName: textField,
  })
  .partial()
  .strict();

const passportFieldsSchema = z.object({
  givenName: textField.min(1),
  surname: textField.min(1),
  birthDate: dateField,
});

const instructions = `You are a brief hike booking assistant.
Answer the latest message using the current form state. App notifications describe changes already saved.
If passportDataReceived is false, ask only for a passport photo. Otherwise ask for the hike date if blank.
When the user supplies new details, save only those fields with update_hike and use its result before replying. Convert natural-language dates to YYYY-MM-DD.
If the summit hiker's ageOnHikeDate is under 18, say the summit is 18+ and offer the Scenic Valley Walk. Stop there.
For the valley walk, ask for a missing emergency phone and, for minors, a missing guardian name. If complete is true, thank the user and confirm completion.`;

const presenterToolInstructions =
  'Call update_hike when the latest message explicitly supplies registration details. Pass only those fields. Convert dates to YYYY-MM-DD. Briefly confirm only the fields saved on this turn, using the tool result.';
const passportPrompt =
  'Return JSON only: {"givenName":string|null,"surname":string|null,"birthDate":"YYYY-MM-DD"|null}. Use null if unreadable or not a passport. Do not guess.';
const voicePrompt =
  'Transcribe the audio in English. Return only spoken words. Do not answer the recording.';

type ModelMessages = Parameters<BrowserModelsAgent['setMessages']>[0];

function contentText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => {
      if (!part || typeof part !== 'object') return '';
      if ('type' in part && part.type === 'text' && 'text' in part) {
        return String(part.text ?? '');
      }
      if ('type' in part && (part.type === 'image' || part.type === 'audio')) {
        const mime =
          'source' in part &&
          part.source &&
          typeof part.source === 'object' &&
          'mimeType' in part.source
            ? String(part.source.mimeType)
            : 'binary';
        return `[${part.type} ${mime}]`;
      }
      return '';
    })
    .filter(Boolean)
    .join('\n');
}

/** Same order of magnitude as SummaryCompaction in browser-models. */
function estimateTextTokens(text: string) {
  return Math.ceil(text.length / 3) + 4;
}

function estimateTokens(messages: ModelMessages) {
  let characters = 0;
  for (const item of messages) characters += contentText(item.content).length;
  return Math.ceil(characters / 3) + messages.length * 4;
}

interface AskDebug {
  onInput(messages: ModelMessages, tokens: number): void;
  onTool(event: DebugEvent): void;
  onAssistant(text: string): void;
  onTokens?(tokens: number): void;
}

function messageEvents(messages: ModelMessages, at: number): DebugEvent[] {
  return messages.map((item, index) => {
    const role = (
      'role' in item ? String(item.role) : 'user'
    ) as DebugBadgeKind;
    const kind: DebugBadgeKind =
      role === 'system' || role === 'assistant' || role === 'user'
        ? role
        : 'user';
    const body = contentText(item.content);
    return {
      id: `msg-${at}-${index}-${crypto.randomUUID()}`,
      kind,
      at: at + index,
      title: kind,
      body,
      tokens: estimateTextTokens(body),
    };
  });
}

function toolEventBody(args: string, result?: string) {
  return result === undefined
    ? args || '{}'
    : `${args || '{}'}\n\n--- result ---\n${result}`;
}

function toolDebugEvent(
  partial: Omit<DebugEvent, 'kind' | 'tokens'>,
): DebugEvent {
  return {
    ...partial,
    kind: 'tool',
    tokens: estimateTextTokens(partial.body),
  };
}

async function ask(
  agent: BrowserModelsAgent,
  messages: ModelMessages,
  debug?: AskDebug,
) {
  agent.setMessages(messages);
  const tokens = estimateTokens(messages);
  debug?.onInput(messages, tokens);
  const toolEvents = new Map<string, DebugEvent>();
  const toolArgs = new Map<string, string>();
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
        if (event.type === 'TOOL_CALL_START') {
          const id = String(event.toolCallId);
          toolArgs.set(id, '');
          const next = toolDebugEvent({
            id,
            at: Date.now(),
            title: String(event.toolCallName),
            body: toolEventBody(''),
          });
          toolEvents.set(id, next);
          debug?.onTool(next);
        }
        if (event.type === 'TOOL_CALL_ARGS') {
          const id = String(event.toolCallId);
          const call = toolEvents.get(id);
          if (call) {
            const args = (toolArgs.get(id) ?? '') + String(event.delta ?? '');
            toolArgs.set(id, args);
            const next = toolDebugEvent({
              id: call.id,
              at: call.at,
              title: call.title,
              finishedAt: call.finishedAt,
              meta: call.meta,
              body: toolEventBody(args),
            });
            toolEvents.set(id, next);
            debug?.onTool(next);
          }
        }
        if (event.type === 'TOOL_CALL_RESULT') {
          const id = String(event.toolCallId);
          const call = toolEvents.get(id);
          if (call) {
            const next = toolDebugEvent({
              id: call.id,
              at: call.at,
              title: call.title,
              meta: call.meta,
              finishedAt: Date.now(),
              body: toolEventBody(
                toolArgs.get(id) ?? '',
                String(event.content ?? ''),
              ),
            });
            toolEvents.set(id, next);
            debug?.onTool(next);
          }
        }
        if (
          event.type === 'CUSTOM' &&
          event.name === 'soverius.compaction' &&
          event.value &&
          typeof event.value === 'object' &&
          'tokensAfter' in event.value
        ) {
          const nextTokens = Number(event.value.tokensAfter);
          if (Number.isFinite(nextTokens)) debug?.onTokens?.(nextTokens);
        }
      },
    },
  );
  if (failure) throw failure;
  if (!reply.trim())
    throw new Error('The model returned no response. Try again.');
  debug?.onAssistant(reply.trim());
  return reply.trim();
}

export function message<Role extends 'system' | 'assistant' | 'user', Content>(
  role: Role,
  content: Content,
) {
  return { id: crypto.randomUUID(), role, content };
}

function readMedia<Type extends 'image' | 'audio'>(blob: Blob, type: Type) {
  return new Promise<{
    type: Type;
    source: { type: 'data'; value: string; mimeType: string };
  }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        type,
        source: {
          type: 'data',
          value: String(reader.result).split(',')[1] ?? '',
          mimeType: blob.type,
        },
      });
    reader.onerror = () =>
      reject(new Error('Could not read the selected media.'));
    reader.readAsDataURL(blob);
  });
}

export function createHikeModel({
  readState,
  applyFormUpdate,
  applyPassportData,
  onDebugChange,
  setup,
}: HikeModelOptions) {
  let chatAgent: BrowserModelsAgent | undefined;
  let speechAgent: BrowserModelsAgent | undefined;
  let passportAgent: BrowserModelsAgent | undefined;
  const debugEntries: AgentDebugInfo[] = [];
  let chatSession = 0;
  let passportSession = 0;
  const activeKey: Record<AgentKind, string | undefined> = {
    chat: undefined,
    speech: undefined,
    passport: undefined,
    tools: 'tools',
  };

  function publishDebug() {
    onDebugChange?.({ agents: [...debugEntries] });
  }

  function engineFor(kind: AgentKind) {
    return kind === 'chat'
      ? chatAgent
      : kind === 'speech'
        ? speechAgent
        : passportAgent;
  }

  function upsertDebug(
    key: string,
    kind: AgentKind,
    patch: Partial<Omit<AgentDebugInfo, 'id' | 'kind'>>,
  ) {
    const index = debugEntries.findIndex((entry) => entry.id === key);
    const previous =
      index >= 0
        ? debugEntries[index]
        : {
            id: key,
            kind,
            label: agentLabels[kind],
            ready: false,
            active: true,
            events: [] as DebugEvent[],
            createdAt: Date.now(),
          };
    const next = {
      ...previous,
      ...patch,
      id: key,
      kind,
      createdAt: previous.createdAt,
    };
    if (index >= 0) debugEntries[index] = next;
    else debugEntries.push(next);
    publishDebug();
  }

  function ensureDebug(kind: AgentKind, reason?: string) {
    if (kind === 'chat') {
      if (!activeKey.chat) beginChatSession(reason ?? 'start');
      return activeKey.chat!;
    }
    if (kind === 'passport') {
      if (!activeKey.passport) beginPassportSession(reason ?? 'image read');
      return activeKey.passport!;
    }
    const key = kind;
    if (!debugEntries.some((entry) => entry.id === key)) {
      activeKey[kind] = key;
      upsertDebug(key, kind, {
        label: agentLabels[kind],
        active: true,
        ready: kind === 'tools',
        events: [],
      });
    }
    return key;
  }

  function recordToolRegistration(
    source: 'localTools' | 'webmcp',
    detail: Record<string, unknown>,
  ) {
    const key = ensureDebug('tools');
    const body = JSON.stringify({ source, ...detail }, null, 2);
    appendEvents(key, 'tools', [
      {
        id: `${source}:${detail.name}`,
        kind: 'register',
        at: Date.now(),
        title: String(detail.name ?? 'tools'),
        body,
        tokens: estimateTextTokens(body),
        meta: `${source === 'webmcp' ? 'WebMCP' : 'Local model'} · ${detail.status}`,
      },
    ]);
  }

  function beginChatSession(reason: string) {
    const previousKey = activeKey.chat;
    if (previousKey) {
      const previous = debugEntries.find((entry) => entry.id === previousKey);
      // Reuse an empty session opened by prepareChat instead of inventing a second box.
      if (previous && previous.events.length === 0) {
        upsertDebug(previousKey, 'chat', {
          sessionReason: reason,
          updatedAt: Date.now(),
        });
        return;
      }
      upsertDebug(previousKey, 'chat', { active: false });
    }
    chatSession += 1;
    const key = `chat-${chatSession}`;
    activeKey.chat = key;
    upsertDebug(key, 'chat', {
      label: `Booking turn ${chatSession}`,
      session: chatSession,
      sessionReason: reason,
      active: true,
      ready: Boolean(chatAgent),
      engineId: chatAgent?.engine().id,
      contextWindow: chatAgent?.engine().contextWindowSize,
      promptTokens: undefined,
      events: [],
      updatedAt: Date.now(),
    });
  }

  function beginPassportSession(reason: string) {
    const previousKey = activeKey.passport;
    if (previousKey) {
      upsertDebug(previousKey, 'passport', { active: false });
    }
    passportSession += 1;
    const key = `passport-${passportSession}`;
    activeKey.passport = key;
    upsertDebug(key, 'passport', {
      label: `Passport read ${passportSession}`,
      session: passportSession,
      sessionReason: reason,
      active: true,
      ready: Boolean(passportAgent),
      engineId: passportAgent?.engine().id,
      contextWindow: passportAgent?.engine().contextWindowSize,
      promptTokens: undefined,
      events: [],
      updatedAt: Date.now(),
    });
    return key;
  }

  function closePassportSession() {
    const key = activeKey.passport;
    if (!key) return;
    upsertDebug(key, 'passport', { active: false, updatedAt: Date.now() });
    activeKey.passport = undefined;
  }

  function appendEvents(key: string, kind: AgentKind, next: DebugEvent[]) {
    const prior = debugEntries.find((entry) => entry.id === key)?.events ?? [];
    const byId = new Map(prior.map((event) => [event.id, event]));
    for (const event of next) byId.set(event.id, event);
    upsertDebug(key, kind, {
      events: [...byId.values()].sort((left, right) => left.at - right.at),
      updatedAt: Date.now(),
    });
  }

  function trackRun(kind: AgentKind): AskDebug {
    const key = ensureDebug(kind);
    return {
      onInput(messages, tokens) {
        const agent = engineFor(kind);
        const at = Date.now();
        upsertDebug(key, kind, {
          ready: true,
          active: true,
          engineId: agent?.engine().id,
          contextWindow: agent?.engine().contextWindowSize,
          promptTokens: tokens,
          updatedAt: at,
        });
        appendEvents(key, kind, messageEvents(messages, at));
      },
      onTool(event) {
        appendEvents(key, kind, [event]);
      },
      onAssistant(text) {
        appendEvents(key, kind, [
          {
            id: crypto.randomUUID(),
            kind: 'assistant',
            at: Date.now(),
            title: 'assistant',
            body: text,
            tokens: estimateTextTokens(text),
          },
        ]);
      },
      onTokens(tokens) {
        upsertDebug(key, kind, { promptTokens: tokens, updatedAt: Date.now() });
      },
    };
  }

  function recordFormToolCall(
    key: string,
    kind: AgentKind,
    fields: Record<string, string>,
    result: FormToolResult | { error: string },
  ) {
    const at = Date.now();
    const body = toolEventBody(JSON.stringify(fields), JSON.stringify(result));
    appendEvents(key, kind, [
      toolDebugEvent({
        id: crypto.randomUUID(),
        at,
        finishedAt: Date.now(),
        title: 'update_hike',
        body,
      }),
    ]);
  }

  function formToolResult(state: FormState): FormToolResult {
    return {
      values: state.values,
      passportDataReceived: state.passportDataReceived,
      ageOnHikeDate: state.ageOnHikeDate,
      certificateRequired: state.missing.includes('training certificate'),
      errors: state.errors,
      complete: state.complete,
    };
  }

  const updateTool: FormUpdateTool = {
    name: 'update_hike',
    description:
      'Patch only. Pass solely the fields the user just supplied. Returns current values, passport status, age on the hike date, and validation.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: editableFields,
    },
    async execute(args, signal) {
      signal?.throwIfAborted();
      const parsed = updateHikeArgs.safeParse(patchArgs(args));
      if (!parsed.success) {
        return {
          error:
            parsed.error.issues[0]?.message ?? 'Invalid registration field.',
        };
      }
      if (Object.keys(parsed.data).length === 0) {
        return { error: 'Pass only the fields the user just supplied.' };
      }
      const update = applyFormUpdate(parsed.data);
      if ('error' in update) return update;
      return formToolResult(update);
    },
  };

  const getFormTool: LocalTool = {
    name: 'get_form',
    description:
      'Read the current registration form without changing it. Returns current values, passport status, age on the hike date, and validation.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {},
    },
    async execute(_args, signal) {
      signal.throwIfAborted();
      return formToolResult(readState());
    },
  };

  let appUpdateInProgress = false;
  const availableTools = { updateHike: updateTool, getForm: getFormTool };
  const enabledTools = setup
    ? (setup.tools?.(availableTools) ?? [])
    : [updateTool, getFormTool];
  const chatTools = enabledTools.map((tool) =>
    tool === updateTool
      ? {
          ...updateTool,
          execute(args: Record<string, unknown>, signal: AbortSignal) {
            if (appUpdateInProgress)
              return Promise.resolve({
                error:
                  'No changes saved. This turn only reports an app update.',
              });
            return updateTool.execute(args, signal);
          },
        }
      : tool,
  );

  function registerTools(signal: AbortSignal) {
    const context = navigator.modelContext ?? document.modelContext;
    for (const tool of enabledTools) {
      const toolSpec = {
        name: tool.name,
        description: tool.description,
        inputSchema: tool.parameters,
      };
      if (!context?.registerTool) {
        recordToolRegistration('webmcp', {
          ...toolSpec,
          status: 'unavailable',
          reason: 'navigator/document.modelContext.registerTool is missing',
        });
        continue;
      }
      try {
        const registration = context.registerTool(
          {
            ...toolSpec,
            async execute(args) {
              return {
                content: [
                  {
                    type: 'text',
                    text: JSON.stringify(await tool.execute(args, signal)),
                  },
                ],
              };
            },
          },
          { signal: signal },
        );
        recordToolRegistration('webmcp', {
          ...toolSpec,
          status: 'registering',
        });
        Promise.resolve(registration).then(
          () => {
            if (!signal.aborted)
              recordToolRegistration('webmcp', {
                ...toolSpec,
                status: 'registered',
              });
          },
          (error: unknown) => {
            if (!signal.aborted)
              recordToolRegistration('webmcp', {
                ...toolSpec,
                status: 'failed',
                reason: error instanceof Error ? error.message : String(error),
              });
          },
        );
      } catch (error) {
        recordToolRegistration('webmcp', {
          ...toolSpec,
          status: 'failed',
          reason: error instanceof Error ? error.message : String(error),
        });
        console.warn('WebMCP registration failed', error);
      }
    }
  }

  async function prepare(
    kind: AgentKind,
    current: BrowserModelsAgent,
    signal: AbortSignal,
  ) {
    const key = ensureDebug(kind, kind === 'chat' ? 'start' : undefined);
    upsertDebug(key, kind, {
      ready: false,
      active: true,
      error: undefined,
      engineId: current.engine().id,
    });
    try {
      const result = await current.prepare({ download: true, signal });
      if (!result.ready) throw new Error('The browser model could not start.');
      upsertDebug(key, kind, {
        ready: true,
        active: false,
        engineId: current.engine().id,
        contextWindow: current.engine().contextWindowSize,
      });
    } catch (error) {
      upsertDebug(key, kind, {
        active: false,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  function prepareChat(signal: AbortSignal) {
    if (setup && !setup.chat)
      return Promise.reject(
        new Error('Add the chat setup in src/presenter.ts first.'),
      );

    const created = !chatAgent;
    chatAgent ??= new BrowserModelsAgent({
      agentId: 'chat',
      description: agentLabels.chat,
      runtimes: [setup?.chat?.runtime() ?? promptApiRuntime()],
      localTools: chatTools,
      compaction: false,
      maxSteps: 3,
    });
    if (created) {
      for (const tool of chatTools) {
        recordToolRegistration('localTools', {
          name: tool.name,
          description: tool.description,
          inputSchema: tool.parameters,
          agentId: 'chat',
          status: 'registered',
        });
      }
    }
    return prepare('chat', chatAgent, signal);
  }

  function prepareVoice(signal: AbortSignal) {
    speechAgent ??= new BrowserModelsAgent({
      agentId: 'speech',
      description: agentLabels.speech,
      runtimes: [
        setup?.voice?.runtime() ??
          promptApiRuntime({ audio: true, languages: ['en'] }),
      ],
      compaction: false,
    });
    return prepare('speech', speechAgent, signal);
  }

  async function readPassport(
    passportImage: File,
    signal: AbortSignal,
    onReading: () => void,
  ) {
    const key = beginPassportSession('image read');
    try {
      passportAgent ??= new BrowserModelsAgent({
        agentId: 'passport',
        description: agentLabels.passport,
        runtimes: [
          setup?.passport?.runtime() ?? promptApiRuntime({ images: true }),
        ],
        compaction: false,
      });
      await prepare('passport', passportAgent, signal);
      onReading();
      const result = await ask(
        passportAgent,
        [
          message('user', [
            {
              type: 'text' as const,
              text: setup?.passport?.prompt ?? passportPrompt,
            },
            await readMedia(passportImage, 'image'),
          ]),
        ],
        trackRun('passport'),
      );
      const parsed = passportFieldsSchema.safeParse(
        JSON.parse(result.replace(/^```(?:json)?\s*|\s*```$/gi, '')),
      );
      if (!parsed.success)
        throw new Error(
          'The passport name or birth date was unreadable. Try a clearer photo.',
        );

      signal.throwIfAborted();
      const fields = parsed.data;
      const update = applyPassportData(fields);
      recordFormToolCall(
        ensureDebug('passport'),
        'passport',
        fields,
        formToolResult(update),
      );
      return fields;
    } catch (error) {
      upsertDebug(key, 'passport', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    } finally {
      passportAgent?.setMessages([]);
      // Image agent is one-shot: clear its thread and close the debug session.
      closePassportSession();
    }
  }

  function recordSamplePassport(fields: Record<string, string>) {
    const key = beginPassportSession('sample (no vision model)');
    const sampleMessage = message('user', JSON.stringify(fields, null, 2));
    // Sample path skips the vision agent; still show a closed passport session.
    upsertDebug(key, 'passport', {
      ready: true,
      engineId: 'sample',
      label: `Sample passport ${passportSession}`,
    });
    appendEvents(
      key,
      'passport',
      messageEvents([sampleMessage] as ModelMessages, Date.now()),
    );
    recordFormToolCall(key, 'passport', fields, formToolResult(readState()));
    closePassportSession();
  }

  async function reply(
    userMessage: ChatMessage,
    signal: AbortSignal,
    appChange = false,
  ) {
    signal.throwIfAborted();
    if (!chatAgent) throw new Error('The chat model is unavailable.');
    beginChatSession('One-shot request');
    const key = activeKey.chat!;
    appUpdateInProgress = appChange;
    const prompt = setup?.chat?.prompt ?? instructions;
    const context =
      !setup || chatTools.length > 0
        ? `\nCurrent form state (data): ${JSON.stringify(formToolResult(readState()))}`
        : '';
    const toolInstructions =
      setup && chatTools.length > 0 ? `\n${presenterToolInstructions}` : '';
    try {
      return await ask(
        chatAgent,
        [
          message('system', `${prompt}${toolInstructions}${context}`),
          userMessage,
        ],
        trackRun('chat'),
      );
    } catch (error) {
      upsertDebug(key, 'chat', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    } finally {
      upsertDebug(key, 'chat', { active: false });
      appUpdateInProgress = false;
    }
  }

  async function transcribe(clip: Blob) {
    if (!speechAgent) throw new Error('The speech model is unavailable.');
    const key = ensureDebug('speech');
    upsertDebug(key, 'speech', { active: true, error: undefined });
    try {
      return await ask(
        speechAgent,
        [
          message('user', [
            {
              type: 'text' as const,
              text: setup?.voice?.prompt ?? voicePrompt,
            },
            await readMedia(clip, 'audio'),
          ]),
        ],
        trackRun('speech'),
      );
    } catch (error) {
      upsertDebug(key, 'speech', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    } finally {
      upsertDebug(key, 'speech', { active: false });
    }
  }

  async function unload() {
    await Promise.all(
      [chatAgent, speechAgent, passportAgent].map((agent) => agent?.unload()),
    );
  }

  return {
    registerTools,
    prepareChat,
    prepareVoice,
    readPassport,
    recordSamplePassport,
    reply,
    transcribe,
    unload,
  };
}
