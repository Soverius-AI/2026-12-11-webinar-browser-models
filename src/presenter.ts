import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type {
  CreatePresenterAgent,
  CreatePresenterModel,
} from './presenterModel';

const prompt =
  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';

export const createAgent: CreatePresenterAgent = () =>
  new BrowserModelsAgent({
    runtimes: [promptApiRuntime()],
    compaction: false,
  });

export const createPresenterModel: CreatePresenterModel = (
  { tracePrompt },
  agent,
) => {
  return {
    async load(signal) {
      const result = await agent.prepare({ download: true, signal });
      if (!result.ready) throw new Error('The chat model is unavailable.');
    },
    async reply(text) {
      tracePrompt(prompt);
      agent.setMessages([
        { id: crypto.randomUUID(), role: 'system', content: prompt },
        { id: crypto.randomUUID(), role: 'user', content: text },
      ]);
      let failure: string | undefined;
      const { newMessages } = await agent.runAgent(
        {},
        {
          onRunErrorEvent: ({ event }) => {
            failure = event.message;
          },
        },
      );
      if (failure) throw new Error(failure);

      const answer = newMessages
        .filter((message) => message.role === 'assistant')
        .map((message) => message.content?.trim())
        .filter(Boolean)
        .at(-1);
      if (!answer) throw new Error('The model returned no response.');
      return answer;
    },
  };
};
