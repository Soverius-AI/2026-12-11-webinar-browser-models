window.workshopPresenter = {
  units: [
    {
      id: 'webinar',
      name: 'Browser Models',
    },
  ],
  milestones: [
    {
      id: '00',
      branch: 'presenter/00-starter',
      name: 'Set up the demo',
      unit: 'webinar',
      flow: ['Presenter desk', 'Cursor', 'Chrome', 'Prompt API'],
      actions: [
        {
          label: 'PREPARE',
          title: 'Open the app and editor',
          body: 'Start the dev server in the guided-hike project. Keep the desk on your presenter screen. Open `src/presenter.ts` in Cursor and the Live-coding app in desktop Chrome. Send a message to show it in the transcript before connecting the model. Keep the finished demo ready in a second tab.',
          command: 'npm run dev',
          copyLabel: 'Copy command',
        },
        {
          label: 'CHECK',
          title: 'Warm up Chrome before sharing',
          body: 'Rehearse chat, image recognition, and audio in the same Chrome profile. Use the finished demo for warmup. Download the specimen passport from the sidebar and check microphone access. Reset the live-coding file to the starter before you begin.',
        },
        {
          label: 'SAY',
          title: 'Introduce the order',
          body: '“We’ll start with text, let the model update our form, then add a passport image and voice input. The app supplies current form state to each booking request after tool registration.”',
        },
      ],
      files: [
        {
          path: 'src/presenter.ts',
          diff: "import type { HikeModelSetup } from './hikeModel';\n\n// Open /?presenter and add each capability during the walkthrough.\nexport const presenterSetup: HikeModelSetup = {};\n",
          after:
            "import type { HikeModelSetup } from './hikeModel';\n\n// Open /?presenter and add each capability during the walkthrough.\nexport const presenterSetup: HikeModelSetup = {};\n",
          purpose: 'Empty live-coding setup.',
          pointAt: 'The exported setup object.',
          say: 'We will add four small pieces here.',
        },
      ],
      prompts: [],
      recovery:
        'If the page is already running on another port, open the Vite URL directly. Add `?presenter` for the starter. The same URL without the query opens the finished demo.',
      recoveryCommand: 'npm run dev',
      source: 'PRESENTER.md',
    },
    {
      id: '01',
      branch: 'presenter/01-basic-chat',
      name: 'Basic chat',
      unit: 'webinar',
      flow: ['Load model', 'System prompt', 'User prompt', 'Reply'],
      actions: [
        {
          label: 'CODE',
          title: 'Add the text runtime and prompt',
          body: 'Replace `src/presenter.ts` with this first checkpoint. Point to `promptApiRuntime()` and the system prompt.',
          command:
            "import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { HikeModelSetup } from './hikeModel';\n\nexport const presenterSetup: HikeModelSetup = {\n  chat: {\n    runtime: () => promptApiRuntime(),\n    prompt:\n      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',\n  },\n};",
          copyLabel: 'Copy live edit',
        },
        {
          label: 'SHOW',
          title: 'Load the chat model',
          body: 'Save and return to the live-coding tab. Click **Load chat model**. Show the loading state and then the text input.',
        },
        {
          label: 'DEMO',
          title: 'Compare the hikes',
          body: 'Send the question. Open the latest booking turn in the debugger to show the system prompt and user message. The visible chat is the audience’s transcript.',
        },
      ],
      files: [
        {
          path: 'src/presenter.ts',
          diff: "import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { HikeModelSetup } from './hikeModel';\n\nexport const presenterSetup: HikeModelSetup = {\n  chat: {\n    runtime: () => promptApiRuntime(),\n    prompt:\n      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',\n  },\n};",
          after:
            "import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { HikeModelSetup } from './hikeModel';\n\nexport const presenterSetup: HikeModelSetup = {\n  chat: {\n    runtime: () => promptApiRuntime(),\n    prompt:\n      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',\n  },\n};\n",
          purpose:
            'The runtime and system prompt are the only live edits for basic chat.',
          pointAt: 'The runtime factory and prompt.',
          say: 'The app runs a fresh request with the latest message.',
        },
      ],
      prompts: [
        {
          title: 'Compare the hikes',
          prompt: 'Which hike is easier? Compare them in one sentence.',
          before: 'Click Load chat model.',
          expected:
            'The model names the Scenic Valley Walk as the easier route.',
          inspect:
            'Open the booking turn to show the two messages sent to the model.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, paste the starter from Setup. If model preparation takes time, switch to the already warmed finished-demo tab while the starter loads.',
      recoveryCommand:
        "import type { HikeModelSetup } from './hikeModel';\n\n// Open /?presenter and add each capability during the walkthrough.\nexport const presenterSetup: HikeModelSetup = {};\n",
      source: 'PRESENTER.md',
    },
    {
      id: '02',
      branch: 'presenter/02-tool-calling',
      name: 'Tool calling',
      unit: 'webinar',
      flow: ['User message', 'update_hike', 'Validation', 'Form update'],
      actions: [
        {
          label: 'CODE',
          title: 'Register one existing tool',
          body: 'Add this property inside `presenterSetup`. The app already implements the form action and its schema.',
          command: '  tools: ({ updateHike }) => [updateHike],',
          copyLabel: 'Copy live edit',
        },
        {
          label: 'DEMO',
          title: 'Fill the form from text',
          body: 'Reload if needed, click **Load chat model**, and send the name and date of birth. Show the populated fields and their brief highlight.',
        },
        {
          label: 'EXPLAIN',
          title: 'Show the tool result',
          body: 'Expand the newest debugger trace. Point out the tool arguments and returned form state. Tool registration distinguishes local agent binding and WebMCP exposure. The form validates the write.',
        },
      ],
      files: [
        {
          path: 'src/presenter.ts',
          diff: '  tools: ({ updateHike }) => [updateHike],',
          after:
            "import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { HikeModelSetup } from './hikeModel';\n\nexport const presenterSetup: HikeModelSetup = {\n  chat: {\n    runtime: () => promptApiRuntime(),\n    prompt:\n      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',\n  },\n  tools: ({ updateHike }) => [updateHike],\n};\n",
          purpose:
            'The existing tool updates React Hook Form through its validated patch.',
          pointAt: 'The single tool registration line.',
          say: 'The app now includes the current form state in each one-shot request.',
        },
      ],
      prompts: [
        {
          title: 'Fill the registration',
          prompt: 'My name is Alex Berger. I was born on June 15, 2009.',
          before: 'Check that the name and birth date fields are empty.',
          expected: 'Given name, surname, and birth date are saved.',
          inspect:
            'Open update_hike in the debugger and show the actual fields.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, paste the starter from Setup. If the assistant replies without saving, retry with “Set my given name to Alex, surname to Berger, and birth date to 2009-06-15.” Check the fields.',
      recoveryCommand:
        "import type { HikeModelSetup } from './hikeModel';\n\n// Open /?presenter and add each capability during the walkthrough.\nexport const presenterSetup: HikeModelSetup = {};\n",
      source: 'PRESENTER.md',
    },
    {
      id: '03',
      branch: 'presenter/03-image-processing',
      name: 'Image processing',
      unit: 'webinar',
      flow: [
        'Passport photo',
        'Image session',
        'Extracted JSON',
        'Form update',
      ],
      actions: [
        {
          label: 'CODE',
          title: 'Add an image-capable session',
          body: 'Add the passport block inside `presenterSetup`. The app handles reading the file and validating the model response.',
          command:
            "  passport: {\n    runtime: () => promptApiRuntime({ images: true }),\n    prompt: 'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n  },",
          copyLabel: 'Copy live edit',
        },
        {
          label: 'DEMO',
          title: 'Upload and read the passport',
          body: 'Reload if needed, click **Load chat model**, open **Upload a passport photo instead**, select the specimen from the sidebar, then click **Read passport**.',
        },
        {
          label: 'SHOW',
          title: 'Show the image and extracted fields',
          body: 'Point to the image preview, then the three filled fields and the passport trace. The sample shortcut applies fixture values, so use the file picker when demonstrating the image model.',
        },
      ],
      files: [
        {
          path: 'src/presenter.ts',
          diff: "  passport: {\n    runtime: () => promptApiRuntime({ images: true }),\n    prompt: 'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n  },",
          after:
            "import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { HikeModelSetup } from './hikeModel';\n\nexport const presenterSetup: HikeModelSetup = {\n  chat: {\n    runtime: () => promptApiRuntime(),\n    prompt:\n      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',\n  },\n  tools: ({ updateHike }) => [updateHike],\n  passport: {\n    runtime: () => promptApiRuntime({ images: true }),\n    prompt: 'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n  },\n};\n",
          purpose: 'The passport reader has its own one-shot image session.',
          pointAt: 'The images option and JSON instruction.',
          say: 'The app validates and applies the extracted fields.',
        },
      ],
      prompts: [],
      recovery:
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, paste the starter from Setup. If the read fails, retry the same specimen. The sample button demonstrates autofill from a fixture.',
      recoveryCommand:
        "import type { HikeModelSetup } from './hikeModel';\n\n// Open /?presenter and add each capability during the walkthrough.\nexport const presenterSetup: HikeModelSetup = {};\n",
      source: 'PRESENTER.md',
    },
    {
      id: '04',
      branch: 'presenter/04-voice-transcription',
      name: 'Voice transcription',
      unit: 'webinar',
      flow: ['Microphone', 'Audio session', 'Transcript', 'Chat reply'],
      actions: [
        {
          label: 'CODE',
          title: 'Add an audio-capable session',
          body: 'Add the voice block inside `presenterSetup`. The recorder and speech UI are already wired.',
          command:
            "  voice: {\n    runtime: () => promptApiRuntime({ audio: true, languages: ['en'] }),\n    prompt: 'Transcribe the audio in English. Return only the spoken words.',\n  },",
          copyLabel: 'Copy live edit',
        },
        {
          label: 'DEMO',
          title: 'Speak a question',
          body: 'Reload if needed and click **Load chat model**. Switch to **Voice**, turn off **Read replies aloud** if you want to focus on input, then click **Listen**. Speak the prompt and click **Stop and send** if it is still listening.',
        },
        {
          label: 'SHOW',
          title: 'Follow the transcript into chat',
          body: 'Show the user message and the speech trace. The transcript enters the same one-shot chat path as typed input. End here.',
        },
      ],
      files: [
        {
          path: 'src/presenter.ts',
          diff: "  voice: {\n    runtime: () => promptApiRuntime({ audio: true, languages: ['en'] }),\n    prompt: 'Transcribe the audio in English. Return only the spoken words.',\n  },",
          after:
            "import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { HikeModelSetup } from './hikeModel';\n\nexport const presenterSetup: HikeModelSetup = {\n  chat: {\n    runtime: () => promptApiRuntime(),\n    prompt:\n      'You are a concise guided-hike assistant. The Scenic Valley Walk is an easy walk with meadow and mountain views. The Summit Ascent is challenging and requires hikers to be 18 on the hike date.',\n  },\n  tools: ({ updateHike }) => [updateHike],\n  passport: {\n    runtime: () => promptApiRuntime({ images: true }),\n    prompt: 'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n  },\n  voice: {\n    runtime: () => promptApiRuntime({ audio: true, languages: ['en'] }),\n    prompt: 'Transcribe the audio in English. Return only the spoken words.',\n  },\n};\n",
          purpose:
            'Voice uses a separate audio session and reuses the chat path.',
          pointAt: 'The audio option, language, and transcription prompt.',
          say: 'The audio model returns words. The chat model answers them.',
        },
      ],
      prompts: [
        {
          title: 'Dictate a route question',
          prompt: 'Which hike is easier?',
          before: 'Wait for Listening… before speaking.',
          expected:
            'The transcript appears as a user message and the model answers.',
          inspect: 'Show the speech trace and then the booking turn.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, paste the starter from Setup. If microphone access is pending, allow it for the demo tab. If audio is unavailable, show the setup and use text to finish the chat example.',
      recoveryCommand:
        "import type { HikeModelSetup } from './hikeModel';\n\n// Open /?presenter and add each capability during the walkthrough.\nexport const presenterSetup: HikeModelSetup = {};\n",
      source: 'PRESENTER.md',
    },
  ],
};
