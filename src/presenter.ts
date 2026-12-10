import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type { HikeModelSetup } from './hikeModel';

export const presenterSetup: HikeModelSetup = {
  chat: {
    runtime: () => promptApiRuntime(),
    prompt:
      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',
  },
  tools: ({ updateHike }) => [updateHike],
};
