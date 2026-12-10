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
          body: 'Check out `presenter/00-starter` and start the dev server. Open the plain Vite URL and `src/hikeAgent.ts`. Type into the message box. Point out the prewritten system prompt and the empty agent factory.',
          command: 'npm run dev',
          copyLabel: 'Copy command',
        },
        {
          label: 'CHECK',
          title: 'Prepare the sample passport',
          body: 'Download the specimen passport for the image-processing step. The starter already has the system prompt. The agent factory starts empty.',
        },
        {
          label: 'CHECK',
          title: 'Warm up the Safari fallback',
          body: 'Before the webinar, load the Basic chat solution once in Safari using the same localhost URL. The first run downloads Qwen3-0.6B. Confirm the debugger shows Transformers.js and send one question before going back to the starter.',
        },
        {
          label: 'SAY',
          title: 'Introduce the order',
          body: '“We start with a chat UI. I’ll implement the async model reply, then connect a form tool, a passport reader, and voice transcription.”',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          after:
            "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          purpose: 'The chat UI runs without a model instance.',
          pointAt: 'The prewritten system prompt and the empty agent factory.',
          say: null,
        },
      ],
      prompts: [],
      recovery:
        'Open the URL Vite prints. The checkout determines which checkpoint runs.',
      recoveryCommand: 'npm run dev',
      source: 'PRESENTER.md',
    },
    {
      id: '01',
      branch: 'presenter/01-basic-chat',
      name: 'Basic chat',
      unit: 'webinar',
      flow: [
        'Prompt API or Transformers.js',
        'Add user message',
        'Run agent',
        'Reply',
      ],
      actions: [
        {
          label: 'CODE',
          title: 'Create the conversation agent',
          body: 'In `src/hikeAgent.ts`, create a `BrowserModelsAgent` with the Prompt API runtime. Add the prewritten system prompt once with `addMessage()` and return the agent.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'SHOW',
          title: 'Load the chat model',
          body: 'Click **Load chat model**. The app prepares the agent returned by `useBrowserAgent`. Then send the route question.',
        },
        {
          label: 'DEMO',
          title: 'Show the retained conversation',
          body: 'Open `src/hikeModel.ts` to show the `addMessage()` and `runAgent()` calls. The transcript reads the agent’s messages directly. Ask the follow-up without repeating the route name.',
        },
        {
          label: 'CODE',
          title: 'Add Transformers.js as the fallback',
          body: 'In `src/hikeAgent.ts`, import `transformersRuntime`. Add Qwen3-0.6B after `promptApiRuntime()` in the same `runtimes` array. Use the WASM backend and disable thinking for a short live reply.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          copyLabel: 'Copy fallback checkpoint',
        },
        {
          label: 'DEMO',
          title: 'Run the same chat in Safari',
          body: 'Open the same localhost URL in Safari. Click **Load chat model** and point to **Transformers.js** in the debugger. Ask **Which hike is easier?**. The first load downloads the model, so rehearse once before presenting.',
        },
        {
          label: 'CODE',
          title: 'Connect the local AG-UI event stream',
          body: 'Back in Chrome, add this effect to `src/useBrowserAgent.ts`. It connects the agent to page messages and unsubscribes when the hook unmounts. The installed AG-UI / A2UI Inspector captures network streams, so use the Console for this in-page run.',
          command: 'useEffect(() => agent.connectDevtools(), [agent]);',
          copyLabel: 'Copy the effect',
        },
        {
          label: 'SHOW',
          title: 'Watch local AG-UI events in Chrome',
          body: 'Open the Chrome DevTools Console and paste this listener. Send another hike question and point to RUN_STARTED, TEXT_MESSAGE_CONTENT, and RUN_FINISHED. Reload the page to clear the listener.',
          command:
            "window.addEventListener('message', ({ source, data }) => {\n  if (source === window && data?.source === 'soverius-ai/devtools') {\n    console.log(data.event.type, data.agentId);\n  }\n});",
          copyLabel: 'Copy Console listener',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          purpose: 'The agent keeps its conversation history across turns.',
          pointAt:
            'The ordered runtimes and the system message added once at creation.',
          say: null,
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
            'Show the system prompt, the user message, and the reply in the debugger.',
        },
        {
          title: 'Follow up using conversation history',
          prompt: 'What views would I see on that one?',
          before: 'Send the route comparison question first.',
          expected:
            'The assistant uses the previous answer to identify the Scenic Valley Walk.',
          inspect: 'The same agent receives a second user message.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, restore the empty adapter from Setup. If Safari is still downloading, use the prewarmed Safari tab on the same origin.',
      recoveryCommand:
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          title: 'Register the form tool',
          body: 'In `src/hikeAgent.ts`, pass `updateHike` to `localTools` and register it in `onChatLoaded()`. Add a short tool instruction to the system prompt. The app supplies current form state to the request.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'DEMO',
          title: 'Fill the form from text',
          body: 'Reload if needed, click **Load chat model**, and send the name and date of birth. Show the populated fields and their brief highlight.',
        },
        {
          label: 'EXPLAIN',
          title: 'Show the tool result',
          body: 'Expand the latest debugger trace and show the tool arguments and its returned form state. Tool registration shows both the local agent binding and WebMCP exposure where available.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -2,5 +2,5 @@\n import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n import { transformersRuntime } from '@soverius-ai/browser-models/transformers';\n-import type { BindBookingActions } from './hikeModel';\n+import type { BindBookingActions, BookingContext } from './hikeModel';\n \n const prompt =\n@@ -12,5 +12,5 @@\n };\n \n-export const createAgent = () => {\n+export const createAgent = ({ updateHike }: BookingContext) => {\n   const agent = new BrowserModelsAgent({\n     runtimes: [\n@@ -23,12 +23,25 @@\n       }),\n     ],\n+    localTools: [updateHike],\n+    maxSteps: 3,\n   });\n   agent.addMessage({\n     id: crypto.randomUUID(),\n     role: 'system',\n-    content: prompt,\n+    content:\n+      prompt +\n+      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n   });\n   return agent;\n };\n \n-export const bindBookingActions: BindBookingActions | undefined = undefined;\n+export const bindBookingActions: BindBookingActions = ({\n+  registerTool,\n+  updateHike,\n+}) => {\n+  return {\n+    onChatLoaded(signal) {\n+      registerTool(updateHike, signal);\n+    },\n+  };\n+};\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n  };\n};\n",
          purpose:
            'The form owns the tool schema, validation, writes, and field highlights.',
          pointAt: 'localTools, registerTool(), and the latest form state.',
          say: null,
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
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, restore the empty adapter from Setup. If the assistant replies without saving, retry with “Set my given name to Alex, surname to Berger, and birth date to 2009-06-15.” Check the fields.',
      recoveryCommand:
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          title: 'Implement passport reading',
          body: 'In `src/hikeAgent.ts`, create an image-capable Prompt API engine. In `readPassport()`, send the uploaded file and extraction prompt, collect the reply, and return parsed JSON.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    async unload() {\n      await vision.unload();\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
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
          path: 'src/hikeAgent.ts',
          diff: "@@ -1,4 +1,7 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n-import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import {\n+  PromptApiEngine,\n+  promptApiRuntime,\n+} from '@soverius-ai/browser-models/prompt-api';\n import { transformersRuntime } from '@soverius-ai/browser-models/transformers';\n import type { BindBookingActions, BookingContext } from './hikeModel';\n@@ -40,8 +43,29 @@\n   updateHike,\n }) => {\n+  const vision = new PromptApiEngine({ images: true });\n+\n   return {\n     onChatLoaded(signal) {\n       registerTool(updateHike, signal);\n     },\n+    async readPassport(image, signal) {\n+      let text = '';\n+      for await (const chunk of vision.generate({\n+        images: [image],\n+        signal,\n+        messages: [\n+          {\n+            role: 'user',\n+            content:\n+              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n+          },\n+        ],\n+      }))\n+        text += chunk;\n+      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n+    },\n+    async unload() {\n+      await vision.unload();\n+    },\n   };\n };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    async unload() {\n      await vision.unload();\n    },\n  };\n};\n",
          purpose:
            'The form validates the extracted fields before applying them.',
          pointAt: 'The image engine, the file input, and JSON parsing.',
          say: null,
        },
      ],
      prompts: [],
      recovery:
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, restore the empty adapter from Setup. If the read fails, retry the same specimen. The sample button demonstrates autofill from a fixture.',
      recoveryCommand:
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          title: 'Implement voice transcription',
          body: 'In `src/hikeAgent.ts`, add an audio-capable Prompt API engine. Implement `loadVoice()` and `transcribe()` with an English transcription prompt. Return the spoken words as text.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([vision.unload(), speech.unload()]);\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'DEMO',
          title: 'Speak a question',
          body: 'Reload if needed and click **Load chat model**. Switch to **Voice**, turn off **Read replies aloud** if you want to focus on input, then click **Listen**. Speak the prompt and click **Stop and send** if it is still listening.',
        },
        {
          label: 'SHOW',
          title: 'Follow the transcript into chat',
          body: 'Show the user message and the speech trace. The transcript enters the same chat path as typed input. End here.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -44,4 +44,5 @@\n }) => {\n   const vision = new PromptApiEngine({ images: true });\n+  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n \n   return {\n@@ -65,6 +66,23 @@\n       return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n     },\n+    loadVoice: (signal) => speech.load({ signal }),\n+    async transcribe(clip, signal) {\n+      let text = '';\n+      for await (const chunk of speech.generate({\n+        audio: [clip],\n+        signal,\n+        messages: [\n+          {\n+            role: 'user',\n+            content:\n+              'Transcribe the audio in English. Return only the spoken words.',\n+          },\n+        ],\n+      }))\n+        text += chunk;\n+      return text.trim();\n+    },\n     async unload() {\n-      await vision.unload();\n+      await Promise.all([vision.unload(), speech.unload()]);\n     },\n   };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { transformersRuntime } from '@soverius-ai/browser-models/transformers';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nconst qwenGeneration = {\n  do_sample: false,\n  tokenizer_encode_kwargs: { enable_thinking: false },\n};\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      transformersRuntime('onnx-community/Qwen3-0.6B-ONNX', {\n        device: 'wasm',\n        dtype: 'q8',\n        maxNewTokens: 96,\n        generation: qwenGeneration,\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([vision.unload(), speech.unload()]);\n    },\n  };\n};\n",
          purpose:
            'The UI sends the transcript through the same reply function as typed input.',
          pointAt: 'The audio engine and returned transcript.',
          say: null,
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
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, restore the empty adapter from Setup. If microphone access is pending, allow it for the demo tab. If audio is unavailable, show the setup and use text to finish the chat example.',
      recoveryCommand:
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
      source: 'PRESENTER.md',
    },
  ],
};
