import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import type { BindBookingActions, BookingContext } from './hikeModel';

const prompt =
  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';

// Connect the agent and its reply during the live coding.
export const createAgent:
  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;
export const bindBookingActions: BindBookingActions | undefined = undefined;
