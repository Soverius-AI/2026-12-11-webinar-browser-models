import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';
import type { BindBookingActions, BookingContext } from './hikeModel';

const prompt =
  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';

export const createAgent = ({ updateHike }: BookingContext) => {
  const agent = new BrowserModelsAgent({
    runtimes: [
      promptApiRuntime(),
      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {
        worker: () =>
          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {
            type: 'module',
          }),
      }),
    ],
    localTools: [updateHike],
    maxSteps: 3,
  });
  agent.addMessage({
    id: crypto.randomUUID(),
    role: 'system',
    content:
      prompt +
      '\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',
  });
  return agent;
};

export const bindBookingActions: BindBookingActions = ({
  registerTool,
  updateHike,
}) => {
  return {
    onChatLoaded(signal) {
      registerTool(updateHike, signal);
    },
  };
};
