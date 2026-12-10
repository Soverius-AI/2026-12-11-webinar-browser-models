import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type { BindBookingActions } from './hikeModel';

const prompt =
  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';

export const createAgent = () => {
  const agent = new BrowserModelsAgent({
    runtimes: [promptApiRuntime()],
  });
  agent.addMessage({
    id: crypto.randomUUID(),
    role: 'system',
    content: prompt,
  });
  return agent;
};

export const bindBookingActions: BindBookingActions | undefined = undefined;
