import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type { CreatePresenterModel } from './presenterModel';

const hikePrompt =
  'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.';

export const createPresenterModel: CreatePresenterModel = ({ tracePrompt }) => {
  const agent = new BrowserModelsAgent({
    runtimes: [promptApiRuntime()],
    compaction: false,
  });

  return {
    async load(signal) {
      const result = await agent.prepare({ download: true, signal });
      if (!result.ready) throw new Error('The chat model is unavailable.');
    },
    async reply(text) {
      tracePrompt(hikePrompt);
      agent.setMessages([
        { id: crypto.randomUUID(), role: 'system', content: hikePrompt },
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
    unload: () => agent.unload(),
  };
};
