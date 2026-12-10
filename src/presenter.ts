import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type { HikeModelSetup } from './hikeModel';

export const presenterSetup: HikeModelSetup = {
  chat: {
    runtime: () => promptApiRuntime(),
    prompt:
      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',
  },
  tools: ({ updateHike }) => [updateHike],
  passport: {
    runtime: () => promptApiRuntime({ images: true }),
    prompt: 'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',
  },
  voice: {
    runtime: () => promptApiRuntime({ audio: true, languages: ['en'] }),
    prompt: 'Transcribe the audio in English. Return only the spoken words.',
  },
};
