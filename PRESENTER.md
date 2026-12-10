# Guided hike live-coding walkthrough

Run `npm run dev` and open the URL Vite prints in desktop Chrome with `?presenter` appended. Keep a second tab at the same URL without the query string for the finished booking demo. Edit only `src/presenter.ts` during the walkthrough. After saving each edit, reload the presenter tab if Vite has not refreshed it, then click **Load chat model**. The registration resets on reload, so each section can start with an empty form.

## Solution branches

Each branch contains the themed app, the [presenter desk](/presenter/index.html), and the cumulative code for its checkpoint. Use the starter for live coding. Use a solution branch to rehearse or recover a step from a clean checkout.

| Desk checkpoint          | Branch                             |
| ------------------------ | ---------------------------------- |
| 00 · Set up the demo     | `presenter/00-starter`             |
| 01 · Basic chat          | `presenter/01-basic-chat`          |
| 02 · Tool calling        | `presenter/02-tool-calling`        |
| 03 · Image processing    | `presenter/03-image-processing`    |
| 04 · Voice transcription | `presenter/04-voice-transcription` |

In the starter, type and send a message to show the chat UI before you add a model. The message appears in the transcript.

## 1. Load a model and send a prompt

Add this import and replace the empty setup object.

```ts
import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';
import type { HikeModelSetup } from './hikeModel';

export const presenterSetup: HikeModelSetup = {
  chat: {
    runtime: () => promptApiRuntime(),
    prompt:
      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',
  },
};
```

Click **Load chat model**, then type **Which hike is easier? Compare them in one sentence.** Open the latest booking turn in the debugger to show the system prompt and user message. The chat is displayed in the UI and each model request starts with the latest message.

## 2. Register a tool

Add this property to the setup object.

```ts
  tools: ({ updateHike }) => [updateHike],
```

Type **My name is Alex Berger. I was born on June 15, 2009.** Show the tool arguments and watch the fields fill in. The existing `update_hike` tool validates the patch and writes to the React Hook Form state. The presenter harness also adds a short tool instruction and the current form state to each one-shot request. The debugger lists local agent tool binding and browser WebMCP registration independently.

## 3. Add a passport image session

Add this property.

```ts
  passport: {
    runtime: () => promptApiRuntime({ images: true }),
    prompt: 'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',
  },
```

Expand **Upload a passport photo instead**, choose `public/sample-passport.png`, and click **Read passport**. Watch the preview and the three fields. Use an actual file upload here. **Load sample passport** fills fixture values directly. Image processing uses its own agent and validates the extracted fields before applying them.

## 4. Add a voice transcription session

Add this property.

```ts
  voice: {
    runtime: () => promptApiRuntime({ audio: true, languages: ['en'] }),
    prompt: 'Transcribe the audio in English. Return only the spoken words.',
  },
```

Click **Voice**, turn off **Read replies aloud** if you want to focus on input, then click **Listen**. Speak **Which hike is easier?** and click **Stop and send** if it is still listening. Show the transcribed user message and the separate speech trace. The text is sent through the same one-shot chat path as typed input.

Rehearse the model downloads and microphone permission in the Chrome profile you will use live. For a fresh live-coding start, reset the exported setup object to `{}` and remove the runtime import.
