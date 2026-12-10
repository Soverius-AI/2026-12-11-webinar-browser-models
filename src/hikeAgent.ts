import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import {
  PromptApiEngine,
  promptApiRuntime,
} from '@soverius-ai/browser-models/prompt-api';
import type {
  CreatePresenterAgent,
  CreatePresenterModel,
} from './presenterModel';

const prompt =
  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';

export const createAgent: CreatePresenterAgent = ({ updateHike }) =>
  new BrowserModelsAgent({
    runtimes: [promptApiRuntime()],
    compaction: false,
    localTools: [updateHike],
    maxSteps: 3,
  });

export const createPresenterModel: CreatePresenterModel = (
  { tracePrompt, readForm, updateHike, registerTool },
  agent,
) => {
  const vision = new PromptApiEngine({ images: true });
  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });

  return {
    async load(signal) {
      const result = await agent.prepare({ download: true, signal });
      if (!result.ready) throw new Error('The chat model is unavailable.');
      registerTool(updateHike, signal);
    },
    async reply(text) {
      const systemPrompt = [
        prompt,
        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',
        `Current form state: ${JSON.stringify(readForm())}`,
      ].join('\n');
      tracePrompt(systemPrompt);
      agent.setMessages([
        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },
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
    async readPassport(image, signal) {
      let text = '';
      for await (const chunk of vision.generate({
        images: [image],
        signal,
        messages: [
          {
            role: 'user',
            content:
              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',
          },
        ],
      }))
        text += chunk;
      return JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/gi, ''));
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
      await Promise.all([vision.unload(), speech.unload()]);
    },
  };
};
