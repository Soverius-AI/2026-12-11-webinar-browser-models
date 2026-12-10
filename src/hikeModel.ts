import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import type { LocalTool } from '@soverius-ai/browser-models';
import { z } from 'zod';
import type {
  FormState,
  FormToolResult,
  FormUpdateTool,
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
}: HikeModelOptions) {
  const registrations = new Set<string>();
  let appChange = false;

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
      return saveForm(args, signal);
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
    const context = navigator.modelContext ?? document.modelContext;
    if (!context?.registerTool) return;

    const reportFailure = (error: unknown) => {
      if (!signal.aborted)
        console.warn('WebMCP tool registration failed.', error);
    };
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
      void Promise.resolve(registration).catch(reportFailure);
    } catch (error) {
      reportFailure(error);
    }
  }

  const context: BookingContext = {
    updateHike: updateTool,
    registerTool,
  };

  function connect(agent: BrowserModelsAgent, actions: BookingActions = {}) {
    async function prepareChat(signal: AbortSignal) {
      const result = await agent.prepare({ download: true, signal });
      if (!result.ready) throw new Error('The chat model is unavailable.');
      actions.onChatLoaded?.(signal);
    }

    async function sendMessage(
      content: string,
      signal: AbortSignal,
      { visible = true, notification = false } = {},
    ) {
      signal.throwIfAborted();
      if (agent.isRunning) throw new Error('Wait for the current reply.');
      appChange = notification;
      try {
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
        return answer;
      } finally {
        appChange = false;
      }
    }

    async function readPassport(image: File, signal: AbortSignal) {
      if (!actions.readPassport)
        throw new Error('Passport reading is unavailable.');
      const raw = await actions.readPassport(image, signal);
      signal.throwIfAborted();
      const parsed = passportFieldsSchema.safeParse(raw);
      if (!parsed.success) {
        throw new Error(
          'The passport name or birth date was unreadable. Try a clearer photo.',
        );
      }
      applyPassportData(parsed.data);
    }

    async function prepareVoice(signal: AbortSignal) {
      await actions.loadVoice?.(signal);
    }

    async function transcribe(clip: Blob, signal: AbortSignal) {
      if (!actions.transcribe)
        throw new Error('Voice transcription is unavailable.');
      const text = (await actions.transcribe(clip, signal)).trim();
      signal.throwIfAborted();
      if (!text) throw new Error('No speech was transcribed. Try again.');
      return text;
    }

    return {
      prepareChat,
      sendMessage,
      hasTools: () => registrations.size > 0,
      canReadPassport: Boolean(actions.readPassport),
      readPassport,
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
