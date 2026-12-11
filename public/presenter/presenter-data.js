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
          body: 'Check out `presenter/00-starter` and start the dev server. Open the plain Vite URL and `src/hikeAgent.ts`. Show the editable registration form beside the message box. Type into chat and point out the prewritten system prompt and the empty agent factory.',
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
          body: 'Before the webinar, open the Image processing solution in Safari on the same localhost URL. Load the chat model and send a question to cache Qwen3. Upload and read the specimen once to cache Gemma 4 E2B. Go back to the starter branch after both runs.',
        },
        {
          label: 'SAY',
          title: 'Introduce the order',
          body: '“We start with a chat and an editable form. I’ll implement the async model reply, then connect a form tool, a passport reader, and voice transcription.”',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "import type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          after:
            "import type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          edits: [
            {
              path: 'src/hikeAgent.ts',
              diff: "@@ -1,7 +1,20 @@\n-import type { BindBookingActions, CreateAgent } from './hikeModel';\n+import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n+import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import type { BindBookingActions } from './hikeModel';\n \n const prompt =\n   'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n \n-export const createAgent: CreateAgent | undefined = undefined;\n+export const createAgent = () => {\n+  const agent = new BrowserModelsAgent({\n+    runtimes: [promptApiRuntime()],\n+  });\n+  agent.addMessage({\n+    id: crypto.randomUUID(),\n+    role: 'system',\n+    content: prompt,\n+  });\n+  return agent;\n+};\n+\n export const bindBookingActions: BindBookingActions | undefined = undefined;\n",
            },
          ],
          body: 'In `src/hikeAgent.ts`, create a `BrowserModelsAgent` with the Prompt API runtime. Add the prewritten system prompt once with `addMessage()` and return the agent.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'SHOW',
          title: 'Load the chat model',
          body: 'Click **Load chat model**. Basic Chat prepares the agent returned by `useBrowserAgent`. Then send the route question.',
          promptIndex: 0,
        },
        {
          label: 'DEMO',
          title: 'Show the retained conversation',
          body: 'Open `src/hikeModel.ts` to show the `addMessage()` and `runAgent()` calls. The transcript reads the agent’s messages directly. Ask the follow-up without repeating the route name.',
          promptIndex: 1,
        },
        {
          label: 'CODE',
          title: 'Add WebLLM in a worker',
          edits: [
            {
              path: 'src/hikeAgent.ts',
              diff: "@@ -1,5 +1,6 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n import type { BindBookingActions } from './hikeModel';\n \n const prompt =\n@@ -7,7 +8,15 @@\n \n export const createAgent = () => {\n   const agent = new BrowserModelsAgent({\n-    runtimes: [promptApiRuntime()],\n+    runtimes: [\n+      promptApiRuntime(),\n+      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n+        worker: () =>\n+          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n+            type: 'module',\n+          }),\n+      }),\n+    ],\n   });\n   agent.addMessage({\n     id: crypto.randomUUID(),\n",
            },
          ],
          body: 'In `src/hikeAgent.ts`, add `webLlmRuntime()` after `promptApiRuntime()`. Pass a worker factory pointing to `src/web-llm.worker.ts`. That file starts the engine in a Web Worker, and WebGPU handles the model computation.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content: prompt,\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          copyLabel: 'Copy fallback checkpoint',
        },
        {
          label: 'DEMO',
          title: 'Run the same chat in Safari',
          body: 'Open the same localhost URL in Safari. Click **Load chat model**, then send the route question. Show the reply in chat. Safari needs WebGPU support. The first load downloads the model, so rehearse once before presenting.',
          promptIndex: 0,
        },
        {
          label: 'CODE',
          title: 'Log local AG-UI events in the Console',
          body: 'Add the `onEvent` callback to the existing `agent.subscribe()` in `src/useBrowserAgent.ts`. Open the Chrome Console, filter for `[AG-UI]`, then send the route question. Point to `RUN_STARTED`, `TEXT_MESSAGE_CONTENT`, and `RUN_FINISHED`.',
          promptIndex: 0,
          edits: [
            {
              path: 'src/useBrowserAgent.ts',
              diff: "@@ -7,6 +7,7 @@\n \n   useEffect(() => {\n     const subscription = agent.subscribe({\n+      onEvent: ({ event }) => console.log('[AG-UI]', event.type, event),\n       onMessagesChanged: refresh,\n       onRunInitialized: refresh,\n       onRunFinalized: refresh,\n",
            },
          ],
          command:
            "onEvent: ({ event }) => console.log('[AG-UI]', event.type, event),",
          copyLabel: 'Copy logger',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -1,7 +1,29 @@\n-import type { BindBookingActions, CreateAgent } from './hikeModel';\n+import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n+import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n+import type { BindBookingActions } from './hikeModel';\n \n const prompt =\n   'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n \n-export const createAgent: CreateAgent | undefined = undefined;\n+export const createAgent = () => {\n+  const agent = new BrowserModelsAgent({\n+    runtimes: [\n+      promptApiRuntime(),\n+      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n+        worker: () =>\n+          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n+            type: 'module',\n+          }),\n+      }),\n+    ],\n+  });\n+  agent.addMessage({\n+    id: crypto.randomUUID(),\n+    role: 'system',\n+    content: prompt,\n+  });\n+  return agent;\n+};\n+\n export const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          prompt: 'Which hike is easier?',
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
        "import type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          title: 'Accept tools in createAgent',
          edits: [{ path: 'src/hikeAgent.ts' }],
          body: '`src/hikeModel.ts` defines the prebuilt `update_hike` tool. In `src/hikeAgent.ts`, extend `createAgent` to accept a tool list, pass it to `localTools`, and add the short tool instruction to the system prompt.',
          referenceTitle: 'Prebuilt tool definition',
          references: [
            {
              path: 'src/hikeModel.ts',
              code: "  const updateTool: FormUpdateTool = {\n    name: 'update_hike',\n    description:\n      'Patch only. Pass solely the fields the user just supplied. Returns current values, passport status, age on the hike date, and validation.',\n    parameters: {\n      type: 'object',\n      additionalProperties: false,\n      properties: editableFields,\n    },\n    async execute(args, signal) {\n      return saveForm(args, signal);\n    },\n  };",
            },
          ],
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent = (tools = []) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: tools,\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'CODE',
          title: 'Pass update_hike from the booking hook',
          edits: [{ path: 'src/useBookingChat.ts' }],
          body: 'In `src/useBookingChat.ts`, add `booking.updateHike` to the `tools` array. The hook passes that list into `createAgent`.',
          command: 'const tools: readonly LocalTool[] = [booking.updateHike];',
          copyLabel: 'Copy tool wiring',
        },
        {
          label: 'DEMO',
          title: 'Fill the form from text',
          body: 'Stay on the same demo page. Click **Load chat model** and send the name and date of birth. Show the populated fields and their brief highlight.',
          promptIndex: 0,
        },
        {
          label: 'EXPLAIN',
          title: 'Show the tool result',
          body: 'Point to the populated fields in the editable registration form. The tool validates the arguments and saves the values before returning the updated form state. The booking app also exposes `update_hike` through WebMCP on supported browsers.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -1,12 +1,12 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n-import type { BindBookingActions } from './hikeModel';\n+import type { BindBookingActions, CreateAgent } from './hikeModel';\n \n const prompt =\n   'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n \n-export const createAgent = () => {\n+export const createAgent: CreateAgent = (tools = []) => {\n   const agent = new BrowserModelsAgent({\n     runtimes: [\n       promptApiRuntime(),\n@@ -17,11 +17,15 @@\n           }),\n       }),\n     ],\n+    localTools: tools,\n+    maxSteps: 3,\n   });\n   agent.addMessage({\n     id: crypto.randomUUID(),\n     role: 'system',\n-    content: prompt,\n+    content:\n+      prompt +\n+      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n   });\n   return agent;\n };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent = (tools = []) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: tools,\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          purpose:
            'The form owns the tool schema, validation, writes, and field highlights.',
          pointAt:
            'The tools argument, localTools, and the fields returned by update_hike.',
          say: null,
        },
        {
          path: 'src/useBookingChat.ts',
          diff: '@@ -22,7 +22,7 @@\n   chooseRoute,\n }: BookingChatOptions) {\n   const [booking] = useState(() => createHikeModel({ applyFormUpdate }));\n-  const tools: readonly LocalTool[] = [];\n+  const tools: readonly LocalTool[] = [booking.updateHike];\n   const hasTools = tools.length > 0;\n   const agent = useBrowserAgent(() =>\n     hasTools ? createAgent(tools) : createAgent(),\n',
          after:
            "import { useEffect, useState } from 'react';\nimport type { LocalTool } from '@soverius-ai/browser-models';\nimport { createHikeModel } from './hikeModel';\nimport type {\n  BindBookingActions,\n  CreateAgent,\n  HikeModelOptions,\n} from './hikeModel';\nimport type { Route } from './types';\nimport { useBrowserAgent } from './useBrowserAgent';\n\nexport interface BookingChatOptions extends HikeModelOptions {\n  createAgent: CreateAgent;\n  bindActions?: BindBookingActions;\n  chooseRoute(route: Route): void;\n}\n\nexport function useBookingChat({\n  createAgent,\n  bindActions,\n  applyFormUpdate,\n  chooseRoute,\n}: BookingChatOptions) {\n  const [booking] = useState(() => createHikeModel({ applyFormUpdate }));\n  const tools: readonly LocalTool[] = [booking.updateHike];\n  const hasTools = tools.length > 0;\n  const agent = useBrowserAgent(() =>\n    hasTools ? createAgent(tools) : createAgent(),\n  );\n  const [actions] = useState(() => bindActions?.());\n  const [controller] = useState(() => new AbortController());\n  const { signal } = controller;\n\n  const [ready, setReady] = useState(false);\n  const [busy, setBusy] = useState(false);\n  const [status, setStatus] = useState('');\n  const pending = agent.isRunning;\n  const disabled = busy || pending;\n\n  useEffect(() => {\n    if (hasTools) booking.registerWebMcpTool(signal);\n    return () => {\n      controller.abort();\n      void actions?.unload?.().catch(() => {});\n    };\n  }, [actions, booking, controller, hasTools, signal]);\n\n  async function load() {\n    setBusy(true);\n    setStatus('Loading the on-device model\u2026');\n    try {\n      const { ready } = await agent.prepare({ download: true, signal });\n      if (!ready) throw new Error('The chat model is unavailable.');\n      setReady(true);\n      setStatus('');\n    } catch (error) {\n      setStatus(error instanceof Error ? error.message : String(error));\n    } finally {\n      setBusy(false);\n    }\n  }\n\n  function send(\n    text: string,\n    options?: { visible?: boolean; notification?: boolean },\n  ) {\n    return booking.sendMessage(agent, text, signal, options);\n  }\n\n  function sendText(text: string) {\n    setStatus('');\n    void send(text).catch((error: unknown) =>\n      setStatus(error instanceof Error ? error.message : String(error)),\n    );\n  }\n\n  async function selectRoute(route: Route) {\n    if (disabled) return;\n    chooseRoute(route);\n    setBusy(true);\n    setStatus('');\n    try {\n      const name = route === 'valley' ? 'Scenic Valley Walk' : 'Summit Ascent';\n      await send(`Select route: ${name}`, { notification: true });\n    } catch (error) {\n      setStatus(error instanceof Error ? error.message : String(error));\n    } finally {\n      setBusy(false);\n    }\n  }\n\n  return {\n    assistant: {\n      agent,\n      disabled,\n      hasTools,\n      load,\n      pending,\n      ready,\n      selectRoute,\n      sendText,\n      status,\n    },\n    actions,\n    send,\n    setBusy,\n    signal,\n  };\n}\n\nexport type BookingChat = ReturnType<typeof useBookingChat>;\n",
          purpose:
            'Passes the prebuilt form tool to createAgent when the booking chat mounts.',
          pointAt: 'The tool array passed into createAgent.',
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
        {
          title: 'Retry the form update',
          prompt:
            'Set my given name to Alex, surname to Berger, and birth date to 2009-06-15.',
          optional: true,
          before: 'Use this if the first reply leaves the fields empty.',
          expected: 'The registration shows Alex Berger and June 15, 2009.',
          inspect: 'Check the three form fields.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy both checkpoint files from Code walkthrough if a live edit fails. To restart from Setup, restore the empty adapter and clear the `tools` array in `useBookingChat.ts`. If the assistant replies without saving, use **Retry the form update** under Demo prompts.',
      recoveryCommand:
        "import type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          edits: [
            {
              path: 'src/hikeAgent.ts',
              diff: "@@ -1,7 +1,11 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n-import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import {\n+  PromptApiEngine,\n+  promptApiRuntime,\n+} from '@soverius-ai/browser-models/prompt-api';\n import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n import type { BindBookingActions, CreateAgent } from './hikeModel';\n+import { parsePassportResponse, passportPrompt } from './passportModel';\n \n const prompt =\n   'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n@@ -30,4 +34,22 @@\n   return agent;\n };\n \n-export const bindBookingActions: BindBookingActions | undefined = undefined;\n+export const bindBookingActions: BindBookingActions = () => {\n+  const vision = new PromptApiEngine({ images: true });\n+\n+  return {\n+    async readPassport(image, signal) {\n+      let text = '';\n+      for await (const chunk of vision.generate({\n+        images: [image],\n+        signal,\n+        messages: [{ role: 'user', content: passportPrompt }],\n+      }))\n+        text += chunk;\n+      return parsePassportResponse(text);\n+    },\n+    async unload() {\n+      await vision.unload();\n+    },\n+  };\n+};\n",
            },
          ],
          body: 'In `src/hikeAgent.ts`, create an image-capable Prompt API engine. Import the prewritten `passportPrompt` and `parsePassportResponse` from `src/passportModel.ts`. In `readPassport()`, send the image with that prompt, collect the reply, and call `parsePassportResponse(text)`.',
          promptIndex: 0,
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, CreateAgent } from './hikeModel';\nimport { parsePassportResponse, passportPrompt } from './passportModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent = (tools = []) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: tools,\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = () => {\n  const vision = new PromptApiEngine({ images: true });\n\n  return {\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [{ role: 'user', content: passportPrompt }],\n      }))\n        text += chunk;\n      return parsePassportResponse(text);\n    },\n    async unload() {\n      await vision.unload();\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'CODE',
          title: 'Add the passport upload',
          edits: [{ path: 'src/components/BookingFeatures.tsx' }],
          body: 'In `src/components/BookingFeatures.tsx`, import `PassportOptions` and render it with the chat and the form’s existing passport callback.',
          command:
            "import type { PassportFields } from '../types';\nimport type { BookingChat } from '../useBookingChat';\nimport { PassportOptions } from './PassportOptions';\n\ninterface BookingFeaturesProps {\n  chat: BookingChat;\n  applyPassportData(fields: PassportFields): void;\n}\n\nexport function BookingFeatures({\n  chat,\n  applyPassportData,\n}: BookingFeaturesProps) {\n  return <PassportOptions chat={chat} apply={applyPassportData} />;\n}\n",
          copyLabel: 'Copy BookingFeatures.tsx',
        },
        {
          label: 'SHOW',
          title: 'Show the vision call and chat handoff',
          body: 'Show how `vision.generate()` receives the image and `passportPrompt`. After the fields are saved, `notify()` sends a separate status message to the booking agent. The status message is hidden from the transcript. The assistant’s reply appears there.',
          referenceTitle: 'Vision call and booking message',
          references: [
            {
              path: 'src/hikeAgent.ts',
              code: "      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [{ role: 'user', content: passportPrompt }],\n      }))\n        text += chunk;\n      return parsePassportResponse(text);",
            },
            {
              path: 'src/usePassport.ts',
              code: "      await notify('The passport details were saved in the form.');",
            },
            {
              path: 'src/components/PassportOptions.tsx',
              code: '      notify={(message) =>\n        send(message, { visible: false, notification: true })\n      }',
            },
            {
              path: 'src/hikeModel.ts',
              code: "      agent.addMessage({\n        id: crypto.randomUUID(),\n        role: 'user',\n        content,\n        metadata: { hideFromChat: !visible },\n      });",
            },
          ],
        },
        {
          label: 'DEMO',
          title: 'Upload and read the passport',
          body: 'Reload the demo tab if needed, click **Load chat model**, open **Upload a passport photo instead**, select the specimen from the sidebar, then click **Read passport**.',
        },
        {
          label: 'SHOW',
          title: 'Show the image and extracted fields',
          body: 'Point to the image preview, then the three filled fields. The sample shortcut applies fixture values, so use the file picker when demonstrating the image model.',
        },
        {
          label: 'CODE',
          title: 'Add the Transformers.js vision fallback',
          edits: [
            {
              path: 'src/hikeAgent.ts',
              diff: "@@ -3,6 +3,7 @@\n   PromptApiEngine,\n   promptApiRuntime,\n } from '@soverius-ai/browser-models/prompt-api';\n+import { TransformersJsEngine } from '@soverius-ai/browser-models/transformers';\n import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n import type { BindBookingActions, CreateAgent } from './hikeModel';\n import { parsePassportResponse, passportPrompt } from './passportModel';\n@@ -35,10 +36,18 @@\n };\n \n export const bindBookingActions: BindBookingActions = () => {\n-  const vision = new PromptApiEngine({ images: true });\n+  const promptApiVision = new PromptApiEngine({ images: true });\n+  const transformersVision = new TransformersJsEngine(\n+    'onnx-community/gemma-4-E2B-it-ONNX',\n+    { task: 'image-text-to-text', maxNewTokens: 128 },\n+  );\n \n   return {\n     async readPassport(image, signal) {\n+      const vision =\n+        (await promptApiVision.availability()) === 'unavailable'\n+          ? transformersVision\n+          : promptApiVision;\n       let text = '';\n       for await (const chunk of vision.generate({\n         images: [image],\n@@ -49,7 +58,10 @@\n       return parsePassportResponse(text);\n     },\n     async unload() {\n-      await vision.unload();\n+      await Promise.all([\n+        promptApiVision.unload(),\n+        transformersVision.unload(),\n+      ]);\n     },\n   };\n };\n",
            },
          ],
          body: 'In `src/hikeAgent.ts`, add a separate `TransformersJsEngine` for Gemma 4 E2B. In `readPassport()`, choose it when the image-capable Prompt API reports unavailable. Both engines use the same passport prompt and parser.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { TransformersJsEngine } from '@soverius-ai/browser-models/transformers';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, CreateAgent } from './hikeModel';\nimport { parsePassportResponse, passportPrompt } from './passportModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent = (tools = []) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: tools,\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = () => {\n  const promptApiVision = new PromptApiEngine({ images: true });\n  const transformersVision = new TransformersJsEngine(\n    'onnx-community/gemma-4-E2B-it-ONNX',\n    { task: 'image-text-to-text', maxNewTokens: 128 },\n  );\n\n  return {\n    async readPassport(image, signal) {\n      const vision =\n        (await promptApiVision.availability()) === 'unavailable'\n          ? transformersVision\n          : promptApiVision;\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [{ role: 'user', content: passportPrompt }],\n      }))\n        text += chunk;\n      return parsePassportResponse(text);\n    },\n    async unload() {\n      await Promise.all([\n        promptApiVision.unload(),\n        transformersVision.unload(),\n      ]);\n    },\n  };\n};\n",
          copyLabel: 'Copy Safari vision checkpoint',
        },
        {
          label: 'DEMO',
          title: 'Read the specimen in Safari',
          body: 'Open the same localhost URL in Safari 26 or newer with WebGPU. Click **Load chat model**, upload the specimen, and click **Read passport**. Show the extracted name and birth date. Run this once before the webinar on the same origin to cache the vision model.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -1,7 +1,12 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n-import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import {\n+  PromptApiEngine,\n+  promptApiRuntime,\n+} from '@soverius-ai/browser-models/prompt-api';\n+import { TransformersJsEngine } from '@soverius-ai/browser-models/transformers';\n import { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\n import type { BindBookingActions, CreateAgent } from './hikeModel';\n+import { parsePassportResponse, passportPrompt } from './passportModel';\n \n const prompt =\n   'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n@@ -30,4 +35,33 @@\n   return agent;\n };\n \n-export const bindBookingActions: BindBookingActions | undefined = undefined;\n+export const bindBookingActions: BindBookingActions = () => {\n+  const promptApiVision = new PromptApiEngine({ images: true });\n+  const transformersVision = new TransformersJsEngine(\n+    'onnx-community/gemma-4-E2B-it-ONNX',\n+    { task: 'image-text-to-text', maxNewTokens: 128 },\n+  );\n+\n+  return {\n+    async readPassport(image, signal) {\n+      const vision =\n+        (await promptApiVision.availability()) === 'unavailable'\n+          ? transformersVision\n+          : promptApiVision;\n+      let text = '';\n+      for await (const chunk of vision.generate({\n+        images: [image],\n+        signal,\n+        messages: [{ role: 'user', content: passportPrompt }],\n+      }))\n+        text += chunk;\n+      return parsePassportResponse(text);\n+    },\n+    async unload() {\n+      await Promise.all([\n+        promptApiVision.unload(),\n+        transformersVision.unload(),\n+      ]);\n+    },\n+  };\n+};\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { TransformersJsEngine } from '@soverius-ai/browser-models/transformers';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, CreateAgent } from './hikeModel';\nimport { parsePassportResponse, passportPrompt } from './passportModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent = (tools = []) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: tools,\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = () => {\n  const promptApiVision = new PromptApiEngine({ images: true });\n  const transformersVision = new TransformersJsEngine(\n    'onnx-community/gemma-4-E2B-it-ONNX',\n    { task: 'image-text-to-text', maxNewTokens: 128 },\n  );\n\n  return {\n    async readPassport(image, signal) {\n      const vision =\n        (await promptApiVision.availability()) === 'unavailable'\n          ? transformersVision\n          : promptApiVision;\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [{ role: 'user', content: passportPrompt }],\n      }))\n        text += chunk;\n      return parsePassportResponse(text);\n    },\n    async unload() {\n      await Promise.all([\n        promptApiVision.unload(),\n        transformersVision.unload(),\n      ]);\n    },\n  };\n};\n",
          purpose:
            'The form validates the extracted fields before applying them.',
          pointAt:
            'The image engine, the prewritten prompt, and the parser call.',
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
      prompts: [
        {
          title: 'Passport extraction prompt',
          prompt:
            'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',
          copyLabel: 'Copy extraction prompt',
          before:
            'The prompt is ready as passportPrompt in src/passportModel.ts. Pass it with the uploaded image in readPassport().',
          expected:
            'The model returns the passport name and birth date as JSON.',
          inspect:
            'Click Read passport and show the preview and the populated form fields.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy both checkpoint files from Code walkthrough if a live edit fails. When restarting from Setup, restore the empty adapter, clear the `tools` array in `useBookingChat.ts`, and remove the added components from BookingFeatures.tsx. If the read fails, retry the same specimen. The sample button demonstrates autofill from a fixture.',
      recoveryCommand:
        "import type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          edits: [{ path: 'src/hikeAgent.ts' }],
          body: 'In `src/hikeAgent.ts`, add an audio-capable Prompt API engine. Implement `loadVoice()` and `transcribe()` with an English transcription prompt. Return the spoken words as text.',
          promptIndex: 1,
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { TransformersJsEngine } from '@soverius-ai/browser-models/transformers';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, CreateAgent } from './hikeModel';\nimport { parsePassportResponse, passportPrompt } from './passportModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent = (tools = []) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: tools,\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = () => {\n  const promptApiVision = new PromptApiEngine({ images: true });\n  const transformersVision = new TransformersJsEngine(\n    'onnx-community/gemma-4-E2B-it-ONNX',\n    { task: 'image-text-to-text', maxNewTokens: 128 },\n  );\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    async readPassport(image, signal) {\n      const vision =\n        (await promptApiVision.availability()) === 'unavailable'\n          ? transformersVision\n          : promptApiVision;\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [{ role: 'user', content: passportPrompt }],\n      }))\n        text += chunk;\n      return parsePassportResponse(text);\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([\n        promptApiVision.unload(),\n        transformersVision.unload(),\n        speech.unload(),\n      ]);\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'CODE',
          title: 'Add the microphone controls',
          edits: [{ path: 'src/components/BookingFeatures.tsx' }],
          body: 'In `src/components/BookingFeatures.tsx`, import `VoiceControls` and render it above the passport upload. Pass the same chat.',
          command:
            "import type { PassportFields } from '../types';\nimport type { BookingChat } from '../useBookingChat';\nimport { PassportOptions } from './PassportOptions';\nimport { VoiceControls } from './VoiceControls';\n\ninterface BookingFeaturesProps {\n  chat: BookingChat;\n  applyPassportData(fields: PassportFields): void;\n}\n\nexport function BookingFeatures({\n  chat,\n  applyPassportData,\n}: BookingFeaturesProps) {\n  return (\n    <>\n      <VoiceControls chat={chat} />\n      <PassportOptions chat={chat} apply={applyPassportData} />\n    </>\n  );\n}\n",
          copyLabel: 'Copy BookingFeatures.tsx',
        },
        {
          label: 'DEMO',
          title: 'Speak a question',
          body: 'Reload the demo tab if needed and click **Load chat model**. Below the chat, turn off **Read replies aloud** if you want to focus on input, then click **Listen**. Speak the prompt and click **Stop and send** if it is still listening.',
          promptIndex: 0,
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
          diff: "@@ -41,6 +41,7 @@\n     'onnx-community/gemma-4-E2B-it-ONNX',\n     { task: 'image-text-to-text', maxNewTokens: 128 },\n   );\n+  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n \n   return {\n     async readPassport(image, signal) {\n@@ -57,10 +58,28 @@\n         text += chunk;\n       return parsePassportResponse(text);\n     },\n+    loadVoice: (signal) => speech.load({ signal }),\n+    async transcribe(clip, signal) {\n+      let text = '';\n+      for await (const chunk of speech.generate({\n+        audio: [clip],\n+        signal,\n+        messages: [\n+          {\n+            role: 'user',\n+            content:\n+              'Transcribe the audio in English. Return only the spoken words.',\n+          },\n+        ],\n+      }))\n+        text += chunk;\n+      return text.trim();\n+    },\n     async unload() {\n       await Promise.all([\n         promptApiVision.unload(),\n         transformersVision.unload(),\n+        speech.unload(),\n       ]);\n     },\n   };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport { TransformersJsEngine } from '@soverius-ai/browser-models/transformers';\nimport { webLlmRuntime } from '@soverius-ai/browser-models/web-llm';\nimport type { BindBookingActions, CreateAgent } from './hikeModel';\nimport { parsePassportResponse, passportPrompt } from './passportModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent = (tools = []) => {\n  const agent = new BrowserModelsAgent({\n    runtimes: [\n      promptApiRuntime(),\n      webLlmRuntime('Qwen3-0.6B-q4f16_1-MLC', {\n        worker: () =>\n          new Worker(new URL('./web-llm.worker.ts', import.meta.url), {\n            type: 'module',\n          }),\n      }),\n    ],\n    localTools: tools,\n    maxSteps: 3,\n  });\n  agent.addMessage({\n    id: crypto.randomUUID(),\n    role: 'system',\n    content:\n      prompt +\n      '\\nSave only booking fields explicitly provided in the latest user message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates.',\n  });\n  return agent;\n};\n\nexport const bindBookingActions: BindBookingActions = () => {\n  const promptApiVision = new PromptApiEngine({ images: true });\n  const transformersVision = new TransformersJsEngine(\n    'onnx-community/gemma-4-E2B-it-ONNX',\n    { task: 'image-text-to-text', maxNewTokens: 128 },\n  );\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    async readPassport(image, signal) {\n      const vision =\n        (await promptApiVision.availability()) === 'unavailable'\n          ? transformersVision\n          : promptApiVision;\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [{ role: 'user', content: passportPrompt }],\n      }))\n        text += chunk;\n      return parsePassportResponse(text);\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([\n        promptApiVision.unload(),\n        transformersVision.unload(),\n        speech.unload(),\n      ]);\n    },\n  };\n};\n",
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
          copyLabel: 'Copy spoken question',
          before: 'Wait for Listening… before speaking.',
          expected:
            'The transcript appears as a user message and the model answers.',
          inspect: 'Point to the transcribed message and reply in chat.',
        },
        {
          title: 'Audio transcription prompt',
          prompt:
            'Transcribe the audio in English. Return only the spoken words.',
          copyLabel: 'Copy transcription prompt',
          before: 'Use this in transcribe() with the microphone recording.',
          expected: 'The audio model returns the spoken question as text.',
          inspect:
            'Show how the text goes through the same chat path as typed input.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy both checkpoint files from Code walkthrough if a live edit fails. When restarting from Setup, restore the empty adapter, clear the `tools` array in `useBookingChat.ts`, and remove the added components from BookingFeatures.tsx. If microphone access is pending, allow it for the demo tab. If audio is unavailable, show the setup and use text to finish the chat example.',
      recoveryCommand:
        "import type { BindBookingActions, CreateAgent } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent: CreateAgent | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
      source: 'PRESENTER.md',
    },
  ],
};
