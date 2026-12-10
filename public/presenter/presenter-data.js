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
          body: 'Before the webinar, load the Basic chat solution once in Safari using the same localhost URL. The first run downloads Qwen3. Confirm the chat header shows WebLLM and send one question before going back to the starter.',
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
      flow: ['Prompt API or WebLLM', 'Add user message', 'Run agent', 'Reply'],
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
          title: 'Add WebLLM in a worker',
          body: 'In `src/hikeAgent.ts`, add `webLlmRuntime()` after `promptApiRuntime()`. Pass a worker factory pointing to `src/web-llm.worker.ts`. That file starts the engine in a Web Worker, and WebGPU handles the model computation.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          copyLabel: 'Copy fallback checkpoint',
        },
        {
          label: 'DEMO',
          title: 'Run the same chat in Safari',
          body: 'Open the same localhost URL in Safari. Click **Load chat model** and point to **WebLLM** in the chat header. Ask **Which hike is easier?**. Safari needs WebGPU support. The first load downloads the model, so rehearse once before presenting.',
        },
        {
          label: 'CODE',
          title: 'Connect the local AG-UI event stream',
          body: 'Back in Chrome, add this effect to `src/useBrowserAgent.ts`. It connects the agent to page messages and unsubscribes when the hook unmounts. The installed AG-UI / A2UI Inspector captures network streams. This effect publishes local events as page messages.',
          command: 'useEffect(() => agent.connectDevtools(), [agent]);',
          copyLabel: 'Copy the effect',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          purpose: 'The agent keeps its conversation history across turns.',
          pointAt:
            'The ordered runtimes and the system message added once at creation.',
          say: null,
        },
        {
          path: 'src/web-llm.worker.ts',
          diff: "import { startWebLlmWorker } from '@soverius-ai/browser-models/web-llm/worker';\n\nstartWebLlmWorker();\n",
          after:
            "import { startWebLlmWorker } from '@soverius-ai/browser-models/web-llm/worker';\n\nstartWebLlmWorker();\n",
          purpose: 'Starts the WebLLM runtime inside a dedicated Web Worker.',
          pointAt: 'The single call to startWebLlmWorker().',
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
            'Point to the system prompt in the editor, then the user message and reply in chat.',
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
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n  };\n};\n",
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
          body: 'Point to the populated fields in the editable registration form. In the editor, show how localTools gives the agent access to the tool and registerTool exposes it through WebMCP when available.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -2,10 +2,10 @@\n import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n-import type { BindBookingActions } from './hikeModel';\n+import type { BindBookingActions, BookingContext } from './hikeModel';\n \n const prompt =\n   'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n \n-export const createAgent = () => {\n+export const createAgent = ({ updateHike }: BookingContext) => {\n   const agent = new BrowserModelsAgent({\n     runtimes: [\n@@ -18,12 +18,25 @@\n       }),\n     ],\n+    localTools: [updateHike],\n+    maxSteps: 3,\n   });\n   agent.addMessage({\n     id: crypto.randomUUID(),\n     role: 'system',\n-    content: prompt,\n+    content:\n+      prompt +\n+      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n   });\n   return agent;\n };\n \n-export const bindBookingActions: BindBookingActions | undefined = undefined;\n+export const bindBookingActions: BindBookingActions = ({\n+  registerTool,\n+  updateHike,\n+}) => {\n+  return {\n+    onChatLoaded(signal) {\n+      registerTool(updateHike, signal);\n+    },\n+  };\n+};\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n  };\n};\n",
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
          inspect: 'Point to the highlighted name and birth date fields.',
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
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    async unload() {\n      await vision.unload();\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'CODE',
          title: 'Add the passport upload',
          body: 'In `src/components/BookingFeatures.tsx`, import `PassportOptions` and render it with the chat and the form’s existing passport callback.',
          command:
            "import type { PassportFields } from '../types';\nimport type { BookingChat } from '../useBookingChat';\nimport { PassportOptions } from './PassportOptions';\n\ninterface BookingFeaturesProps {\n  chat: BookingChat;\n  applyPassportData(fields: PassportFields): void;\n}\n\nexport function BookingFeatures({\n  chat,\n  applyPassportData,\n}: BookingFeaturesProps) {\n  return <PassportOptions chat={chat} apply={applyPassportData} />;\n}\n",
          copyLabel: 'Copy BookingFeatures.tsx',
        },
        {
          label: 'DEMO',
          title: 'Upload and read the passport',
          body: 'Reload if needed, click **Load chat model**, open **Upload a passport photo instead**, select the specimen from the sidebar, then click **Read passport**.',
        },
        {
          label: 'SHOW',
          title: 'Show the image and extracted fields',
          body: 'Point to the image preview, then the three filled fields. The sample shortcut applies fixture values, so use the file picker when demonstrating the image model.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -1,4 +1,7 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n-import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import {\n+  PromptApiEngine,\n+  promptApiRuntime,\n+} from '@soverius-ai/browser-models/prompt-api';\n import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n import type { BindBookingActions, BookingContext } from './hikeModel';\n@@ -35,8 +38,29 @@\n   updateHike,\n }) => {\n+  const vision = new PromptApiEngine({ images: true });\n+\n   return {\n     onChatLoaded(signal) {\n       registerTool(updateHike, signal);\n     },\n+    async readPassport(image, signal) {\n+      let text = '';\n+      for await (const chunk of vision.generate({\n+        images: [image],\n+        signal,\n+        messages: [\n+          {\n+            role: 'user',\n+            content:\n+              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n+          },\n+        ],\n+      }))\n+        text += chunk;\n+      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n+    },\n+    async unload() {\n+      await vision.unload();\n+    },\n   };\n };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    async unload() {\n      await vision.unload();\n    },\n  };\n};\n",
          purpose:
            'The form validates the extracted fields before applying them.',
          pointAt: 'The image engine, the file input, and JSON parsing.',
          say: null,
        },
        {
          path: 'src/components/BookingFeatures.tsx',
          diff: "@@ -1,11 +1,15 @@\n import type { PassportFields } from '../types';\n import type { BookingChat } from '../useBookingChat';\n+import { PassportOptions } from './PassportOptions';\n \n interface BookingFeaturesProps {\n   chat: BookingChat;\n   applyPassportData(fields: PassportFields): void;\n }\n \n-export function BookingFeatures(_props: BookingFeaturesProps) {\n-  return null;\n+export function BookingFeatures({\n+  chat,\n+  applyPassportData,\n+}: BookingFeaturesProps) {\n+  return <PassportOptions chat={chat} apply={applyPassportData} />;\n }\n",
          after:
            "import type { PassportFields } from '../types';\nimport type { BookingChat } from '../useBookingChat';\nimport { PassportOptions } from './PassportOptions';\n\ninterface BookingFeaturesProps {\n  chat: BookingChat;\n  applyPassportData(fields: PassportFields): void;\n}\n\nexport function BookingFeatures({\n  chat,\n  applyPassportData,\n}: BookingFeaturesProps) {\n  return <PassportOptions chat={chat} apply={applyPassportData} />;\n}\n",
          purpose:
            'The upload button, preview, and form updates are already implemented.',
          pointAt: 'The PassportOptions import and JSX.',
          say: null,
        },
      ],
      prompts: [],
      recovery:
        'The app resets its form on reload. Copy both checkpoint files from Code walkthrough if a live edit fails. When restarting from Setup, restore the empty adapter and remove the added components from BookingFeatures.tsx. If the read fails, retry the same specimen. The sample button demonstrates autofill from a fixture.',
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
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([vision.unload(), speech.unload()]);\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'CODE',
          title: 'Add the microphone controls',
          body: 'In `src/components/BookingFeatures.tsx`, import `VoiceControls` and render it above the passport upload. Pass the same chat.',
          command:
            "import type { PassportFields } from '../types';\nimport type { BookingChat } from '../useBookingChat';\nimport { PassportOptions } from './PassportOptions';\nimport { VoiceControls } from './VoiceControls';\n\ninterface BookingFeaturesProps {\n  chat: BookingChat;\n  applyPassportData(fields: PassportFields): void;\n}\n\nexport function BookingFeatures({\n  chat,\n  applyPassportData,\n}: BookingFeaturesProps) {\n  return (\n    <>\n      <VoiceControls chat={chat} />\n      <PassportOptions chat={chat} apply={applyPassportData} />\n    </>\n  );\n}\n",
          copyLabel: 'Copy BookingFeatures.tsx',
        },
        {
          label: 'DEMO',
          title: 'Speak a question',
          body: 'Reload if needed and click **Load chat model**. Below the chat, turn off **Read replies aloud** if you want to focus on input, then click **Listen**. Speak the prompt and click **Stop and send** if it is still listening.',
        },
        {
          label: 'SHOW',
          title: 'Follow the transcript into chat',
          body: 'Show the transcribed user message and the assistant’s reply. The transcript enters the same chat path as typed input. End here.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -39,4 +39,5 @@\n }) => {\n   const vision = new PromptApiEngine({ images: true });\n+  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n \n   return {\n@@ -60,6 +61,23 @@\n       return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n     },\n+    loadVoice: (signal) => speech.load({ signal }),\n+    async transcribe(clip, signal) {\n+      let text = '';\n+      for await (const chunk of speech.generate({\n+        audio: [clip],\n+        signal,\n+        messages: [\n+          {\n+            role: 'user',\n+            content:\n+              'Transcribe the audio in English. Return only the spoken words.',\n+          },\n+        ],\n+      }))\n+        text += chunk;\n+      return text.trim();\n+    },\n     async unload() {\n-      await vision.unload();\n+      await Promise.all([vision.unload(), speech.unload()]);\n     },\n   };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = ({\n  registerTool,\n  updateHike,\n}) => {\n  const vision = new PromptApiEngine({ images: true });\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    onChatLoaded(signal) {\n      registerTool(updateHike, signal);\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([vision.unload(), speech.unload()]);\n    },\n  };\n};\n",
          purpose:
            'The UI sends the transcript through the same reply function as typed input.',
          pointAt: 'The audio engine and returned transcript.',
          say: null,
        },
        {
          path: 'src/components/BookingFeatures.tsx',
          diff: "@@ -1,6 +1,7 @@\n import type { PassportFields } from '../types';\n import type { BookingChat } from '../useBookingChat';\n import { PassportOptions } from './PassportOptions';\n+import { VoiceControls } from './VoiceControls';\n \n interface BookingFeaturesProps {\n   chat: BookingChat;\n@@ -11,5 +12,10 @@\n   chat,\n   applyPassportData,\n }: BookingFeaturesProps) {\n-  return <PassportOptions chat={chat} apply={applyPassportData} />;\n+  return (\n+    <>\n+      <VoiceControls chat={chat} />\n+      <PassportOptions chat={chat} apply={applyPassportData} />\n+    </>\n+  );\n }\n",
          after:
            "import type { PassportFields } from '../types';\nimport type { BookingChat } from '../useBookingChat';\nimport { PassportOptions } from './PassportOptions';\nimport { VoiceControls } from './VoiceControls';\n\ninterface BookingFeaturesProps {\n  chat: BookingChat;\n  applyPassportData(fields: PassportFields): void;\n}\n\nexport function BookingFeatures({\n  chat,\n  applyPassportData,\n}: BookingFeaturesProps) {\n  return (\n    <>\n      <VoiceControls chat={chat} />\n      <PassportOptions chat={chat} apply={applyPassportData} />\n    </>\n  );\n}\n",
          purpose:
            'The component handles microphone controls and passes transcribed text into the chat.',
          pointAt: 'The VoiceControls import and JSX.',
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
          inspect: 'Point to the transcribed message and reply in chat.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy both checkpoint files from Code walkthrough if a live edit fails. When restarting from Setup, restore the empty adapter and remove the added components from BookingFeatures.tsx. If microphone access is pending, allow it for the demo tab. If audio is unavailable, show the setup and use text to finish the chat example.',
      recoveryCommand:
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
      source: 'PRESENTER.md',
    },
  ],
};
