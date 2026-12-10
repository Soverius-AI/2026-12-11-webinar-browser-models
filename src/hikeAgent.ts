import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import { transformersRuntime } from '@soverius-ai/browser-models/transformers';
import type { BindBookingActions } from './hikeModel';

const prompt =
  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';

export const createAgent = () => {
  const agent = new BrowserModelsAgent({
    runtimes: [
      promptApiRuntime(),
      transformersRuntime('onnx-community/SmolLM2-360M-Instruct-ONNX', {
        device: 'wasm',
        dtype: 'q4',
        maxNewTokens: 96,
      }),
    ],
  });
  agent.addMessage({
    id: crypto.randomUUID(),
    role: 'system',
    content: prompt,
  });
  return agent;
};

export const bindBookingActions: BindBookingActions | undefined = undefined;
