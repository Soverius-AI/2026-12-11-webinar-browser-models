import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import {
  PromptApiEngine,
  promptApiRuntime,
} from '@soverius-ai/browser-models/prompt-api';
import { TransformersJsEngine } from '@soverius-ai/browser-models/transformers';
import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';
import type { BindBookingActions, CreateAgent } from './hikeModel';
import { parsePassportResponse, passportPrompt } from './passportModel';

const prompt =
  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';

export const createAgent: CreateAgent = (tools = []) => {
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
    localTools: tools,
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

export const bindBookingActions: BindBookingActions = () => {
  const promptApiVision = new PromptApiEngine({ images: true });
  const transformersVision = new TransformersJsEngine(
    'onnx-community/gemma-4-E2B-it-ONNX',
    { task: 'image-text-to-text', maxNewTokens: 128 },
  );
  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });

  return {
    async readPassport(image, signal) {
      const vision =
        (await promptApiVision.availability()) === 'unavailable'
          ? transformersVision
          : promptApiVision;
      let text = '';
      for await (const chunk of vision.generate({
        images: [image],
        signal,
        messages: [{ role: 'user', content: passportPrompt }],
      }))
        text += chunk;
      return parsePassportResponse(text);
    },
    loadVoice: (signal) => speech.load({ signal }),
    async transcribe(clip, signal) {
      let text = '';
      for await (const chunk of speech.generate({
        audio: [clip],
        signal,
        messages: [
          {
            role: 'user',
            content:
              'Transcribe the audio in English. Return only the spoken words.',
          },
        ],
      }))
        text += chunk;
      return text.trim();
    },
    async unload() {
      await Promise.all([
        promptApiVision.unload(),
        transformersVision.unload(),
        speech.unload(),
      ]);
    },
  };
};
