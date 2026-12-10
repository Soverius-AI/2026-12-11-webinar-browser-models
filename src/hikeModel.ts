import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import type { LocalTool } from '@soverius-ai/browser-models';
import { z } from 'zod';
import type {
  AgentDebugInfo,
  DebugEvent,
  FormState,
  FormToolResult,
  FormUpdateTool,
  HikeDebugState,
  PassportFields,
  RegistrationFields,
} from './types';

export interface BookingContext {
  updateHike: LocalTool;
  registerTool(tool: LocalTool, signal: AbortSignal): void;
}

interface BookingActions {
  onChatLoaded?(signal: AbortSignal): void;
  readPassport?(image: File, signal: AbortSignal): Promise<unknown>;
  loadVoice?(signal: AbortSignal): Promise<void>;
  transcribe?(clip: Blob, signal: AbortSignal): Promise<string>;
  unload?(): Promise<void>;
}

export type BindBookingActions = (context: BookingContext) => BookingActions;

export interface HikeModelOptions {
  readState(): FormState;
  applyFormUpdate(
    values: Partial<RegistrationFields>,
  ): FormState | { error: string };
  applyPassportData(fields: PassportFields): FormState;
  onDebugChange?(debug: HikeDebugState): void;
}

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
  route: {
    type: 'string',
    enum: ['valley', 'summit'],
    description: 'Include only when the user explicitly selects a hike.',
  },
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

export function createHikeModel({
  readState,
  applyFormUpdate,
  applyPassportData,
  onDebugChange,
}: HikeModelOptions) {
  const traces: AgentDebugInfo[] = [];
  const registrations = new Set<string>();
  let activeChat: AgentDebugInfo | undefined;
  let appChange = false;
  let chatNumber = 0;
  let passportNumber = 0;

  function publish() {
    onDebugChange?.({
      agents: traces.map((trace) => ({ ...trace, events: [...trace.events] })),
    });
  }

  function startTrace(kind: AgentDebugInfo['kind'], label: string) {
    const trace: AgentDebugInfo = {
      id: crypto.randomUUID(),
      kind,
      label,
      active: true,
      ready: false,
      events: [],
      createdAt: Date.now(),
    };
    traces.push(trace);
    publish();
    return trace;
  }

  function record(
    trace: AgentDebugInfo,
    kind: DebugEvent['kind'],
    body: string,
    title?: string,
  ) {
    trace.events.push({
      id: crypto.randomUUID(),
      kind,
      body,
      title,
      at: Date.now(),
    });
    publish();
  }

  function recordToolCall(
    trace: AgentDebugInfo,
    args: Record<string, unknown>,
    result: unknown,
  ) {
    const body =
      JSON.stringify(args, null, 2) +
      '\n\nResult\n' +
      JSON.stringify(result, null, 2);
    record(trace, 'tool', body, 'update_hike');
  }

  async function run<T>(trace: AgentDebugInfo, operation: () => Promise<T>) {
    try {
      const result = await operation();
      trace.ready = true;
      return result;
    } catch (error) {
      trace.error = error instanceof Error ? error.message : String(error);
      throw error;
    } finally {
      trace.active = false;
      publish();
    }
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
      const result = saveForm(args, signal);
      if (activeChat) recordToolCall(activeChat, args, result);
      return result;
    },
  };

  function saveForm(args: Record<string, unknown>, signal?: AbortSignal) {
    signal?.throwIfAborted();
    if (appChange) return { error: 'This change was already saved.' };
    const parsed = updateHikeArgs.safeParse(patchArgs(args));
    if (!parsed.success) {
      return {
        error: parsed.error.issues[0]?.message ?? 'Invalid registration field.',
      };
    }
    if (Object.keys(parsed.data).length === 0) {
      return { error: 'Pass only the fields the user just supplied.' };
    }
    const update = applyFormUpdate(parsed.data);
    if ('error' in update) return update;
    return formToolResult(update);
  }

  function registerTool(tool: LocalTool, signal: AbortSignal) {
    if (registrations.has(tool.name)) return;
    registrations.add(tool.name);
    const trace =
      traces.find((trace) => trace.kind === 'tools') ??
      startTrace('tools', 'Tool registry');
    trace.active = false;
    trace.ready = true;
    record(
      trace,
      'register',
      JSON.stringify(tool.parameters, null, 2),
      `Local model · ${tool.name}`,
    );
    const context = navigator.modelContext ?? document.modelContext;
    if (!context?.registerTool) {
      record(
        trace,
        'register',
        'This browser does not expose WebMCP.',
        `WebMCP · ${tool.name}`,
      );
      return;
    }

    try {
      const registration = context.registerTool(
        {
          name: tool.name,
          description: tool.description,
          inputSchema: tool.parameters,
          async execute(args) {
            const result = await tool.execute(args, signal);
            return {
              content: [{ type: 'text', text: JSON.stringify(result) }],
            };
          },
        },
        { signal },
      );
      Promise.resolve(registration).then(
        () => {
          if (!signal.aborted)
            record(trace, 'register', 'Registered', `WebMCP · ${tool.name}`);
        },
        (error: unknown) => {
          if (!signal.aborted)
            record(trace, 'register', String(error), `WebMCP · ${tool.name}`);
        },
      );
    } catch (error) {
      record(trace, 'register', String(error), `WebMCP · ${tool.name}`);
    }
  }

  const context: BookingContext = {
    updateHike: updateTool,
    registerTool,
  };

  function connect(agent: BrowserModelsAgent, actions: BookingActions = {}) {
    async function prepareChat(signal: AbortSignal) {
      const trace = startTrace('chat', 'Load chat model');
      await run(trace, async () => {
        const result = await agent.prepare({ download: true, signal });
        if (!result.ready) throw new Error('The chat model is unavailable.');
        trace.engineId = agent.engine().id;
        actions.onChatLoaded?.(signal);
      });
    }

    async function sendMessage(
      content: string,
      signal: AbortSignal,
      { visible = true, notification = false } = {},
    ) {
      signal.throwIfAborted();
      if (agent.isRunning) throw new Error('Wait for the current reply.');
      const trace = startTrace('chat', `Booking turn ${++chatNumber}`);
      trace.ready = true;
      trace.engineId = agent.engine().id;
      for (const entry of agent.messages) {
        if (entry.role === 'system') record(trace, 'system', entry.content);
      }
      record(trace, 'user', content);
      activeChat = trace;
      appChange = notification;
      try {
        return await run(trace, async () => {
          const context =
            registrations.size > 0
              ? [
                  {
                    description: 'Current booking form',
                    value: JSON.stringify(formToolResult(readState())),
                  },
                ]
              : undefined;
          agent.addMessage({
            id: crypto.randomUUID(),
            role: 'user',
            content,
            metadata: { hideFromChat: !visible },
          });
          let failure: string | undefined;
          const { newMessages } = await agent.runAgent(
            { context },
            {
              onRunErrorEvent: ({ event }) => {
                failure = event.message;
              },
            },
          );
          signal.throwIfAborted();
          if (failure) throw new Error(failure);
          const answer = newMessages
            .filter((entry) => entry.role === 'assistant')
            .map((entry) => entry.content?.trim())
            .filter(Boolean)
            .at(-1);
          if (!answer)
            throw new Error('The model returned no response. Try again.');
          record(trace, 'assistant', answer);
          return answer;
        });
      } finally {
        activeChat = undefined;
        appChange = false;
      }
    }

    async function readPassport(image: File, signal: AbortSignal) {
      if (!actions.readPassport)
        throw new Error('Passport reading is unavailable.');
      const read = actions.readPassport.bind(actions);
      const trace = startTrace('passport', `Passport read ${++passportNumber}`);
      record(trace, 'user', `[image ${image.type}]`);
      return run(trace, async () => {
        const raw = await read(image, signal);
        signal.throwIfAborted();
        record(trace, 'assistant', JSON.stringify(raw, null, 2));
        const parsed = passportFieldsSchema.safeParse(raw);
        if (!parsed.success) {
          throw new Error(
            'The passport name or birth date was unreadable. Try a clearer photo.',
          );
        }
        const fields = parsed.data;
        recordToolCall(
          trace,
          fields,
          formToolResult(applyPassportData(fields)),
        );
      });
    }

    function recordSamplePassport(fields: PassportFields) {
      const trace = startTrace(
        'passport',
        `Sample passport ${++passportNumber}`,
      );
      trace.ready = true;
      trace.active = false;
      recordToolCall(trace, fields, formToolResult(readState()));
    }

    async function prepareVoice(signal: AbortSignal) {
      if (!actions.loadVoice) return;
      const trace = startTrace('speech', 'Load audio model');
      await run(trace, async () => actions.loadVoice?.(signal));
    }

    async function transcribe(clip: Blob, signal: AbortSignal) {
      if (!actions.transcribe)
        throw new Error('Voice transcription is unavailable.');
      const transcribeAudio = actions.transcribe.bind(actions);
      const trace = startTrace('speech', 'Transcribe audio');
      record(trace, 'user', `[audio ${clip.type}]`);
      return run(trace, async () => {
        const text = (await transcribeAudio(clip, signal)).trim();
        signal.throwIfAborted();
        if (!text) throw new Error('No speech was transcribed. Try again.');
        record(trace, 'assistant', text);
        return text;
      });
    }

    return {
      prepareChat,
      sendMessage,
      hasTools: () => registrations.size > 0,
      canReadPassport: Boolean(actions.readPassport),
      readPassport,
      recordSamplePassport,
      canTranscribe: Boolean(actions.transcribe),
      prepareVoice,
      transcribe,
      async unload() {
        await actions.unload?.();
      },
    };
  }

  return { context, connect };
}
