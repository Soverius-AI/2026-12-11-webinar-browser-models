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
          body: 'Check out `presenter/00-starter` and start the dev server. Open the plain Vite URL and `src/hikeAgent.ts`. Send a message to show the transcript. Point out the system prompt already in the file.',
          command: 'npm run dev',
          copyLabel: 'Copy command',
        },
        {
          label: 'CHECK',
          title: 'Prepare the sample passport',
          body: 'Download the specimen passport for the image-processing step. The starter has the system prompt and empty exports for the agent and reply implementation.',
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
          diff: "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\n// Connect the agent and its reply during the live coding.\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          after:
            "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\n// Connect the agent and its reply during the live coding.\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
          purpose: 'The chat UI runs without a model instance.',
          pointAt: 'The prewritten system prompt and the two empty exports.',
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
      flow: ['Load model', 'System prompt', 'User prompt', 'Reply'],
      actions: [
        {
          label: 'CODE',
          title: 'Implement the chat model',
          body: 'In `src/hikeAgent.ts`, create a `BrowserModelsAgent` with the Prompt API runtime. `useBrowserAgent` returns the instance to `bindBookingActions`. Reuse the prewritten system prompt in `reply()`, set the latest user message, run the agent, and return its final text.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt },\n  agent,\n) => {\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n    },\n    async reply(text) {\n      tracePrompt(prompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: prompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n  };\n};\n",
          copyLabel: 'Copy checkpoint',
        },
        {
          label: 'SHOW',
          title: 'Load the chat model',
          body: 'Click **Load chat model** to call the `load()` method you just implemented. Show the loading state and then send the route question.',
        },
        {
          label: 'DEMO',
          title: 'Compare the hikes',
          body: 'Open the latest debugger trace to show the system prompt and user message. The transcript stays in the UI across turns.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt },\n  agent,\n) => {\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n    },\n    async reply(text) {\n      tracePrompt(prompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: prompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n  };\n};\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = () =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt },\n  agent,\n) => {\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n    },\n    async reply(text) {\n      tracePrompt(prompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: prompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n  };\n};\n",
          purpose:
            'The model receives the system prompt and latest user message on every call.',
          pointAt:
            'The agent factory, the instance parameter, and the async reply() method.',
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
            'Open the booking turn to show the two messages sent to the model.',
        },
      ],
      recovery:
        'The app resets its form on reload. Copy the full checkpoint from Code walkthrough if a live edit fails. To restart the walkthrough, restore the empty adapter from Setup.',
      recoveryCommand:
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\n// Connect the agent and its reply during the live coding.\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
          body: 'In `src/hikeAgent.ts`, pass `updateHike` to `localTools` and call `registerTool(updateHike, signal)` after loading. Add a tool instruction and the current form state to the prompt.',
          command:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt, readForm, updateHike, registerTool },\n  agent,\n) => {\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n      registerTool(updateHike, signal);\n    },\n    async reply(text) {\n      const systemPrompt = [\n        prompt,\n        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',\n        `Current form state: ${JSON.stringify(readForm())}`,\n      ].join('\\n');\n      tracePrompt(systemPrompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n  };\n};\n",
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
          diff: "@@ -1,17 +1,19 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n-import type { BindBookingActions } from './hikeModel';\n+import type { BindBookingActions, BookingContext } from './hikeModel';\n \n const prompt =\n   'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n \n-export const createAgent = () =>\n+export const createAgent = ({ updateHike }: BookingContext) =>\n   new BrowserModelsAgent({\n     runtimes: [promptApiRuntime()],\n     compaction: false,\n+    localTools: [updateHike],\n+    maxSteps: 3,\n   });\n \n export const bindBookingActions: BindBookingActions = (\n-  { tracePrompt },\n+  { tracePrompt, readForm, updateHike, registerTool },\n   agent,\n ) => {\n@@ -20,9 +22,15 @@\n       const result = await agent.prepare({ download: true, signal });\n       if (!result.ready) throw new Error('The chat model is unavailable.');\n+      registerTool(updateHike, signal);\n     },\n     async reply(text) {\n-      tracePrompt(prompt);\n+      const systemPrompt = [\n+        prompt,\n+        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',\n+        `Current form state: ${JSON.stringify(readForm())}`,\n+      ].join('\\n');\n+      tracePrompt(systemPrompt);\n       agent.setMessages([\n-        { id: crypto.randomUUID(), role: 'system', content: prompt },\n+        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },\n         { id: crypto.randomUUID(), role: 'user', content: text },\n       ]);\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt, readForm, updateHike, registerTool },\n  agent,\n) => {\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n      registerTool(updateHike, signal);\n    },\n    async reply(text) {\n      const systemPrompt = [\n        prompt,\n        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',\n        `Current form state: ${JSON.stringify(readForm())}`,\n      ].join('\\n');\n      tracePrompt(systemPrompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n  };\n};\n",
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
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\n// Connect the agent and its reply during the live coding.\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt, readForm, updateHike, registerTool },\n  agent,\n) => {\n  const vision = new PromptApiEngine({ images: true });\n\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n      registerTool(updateHike, signal);\n    },\n    async reply(text) {\n      const systemPrompt = [\n        prompt,\n        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',\n        `Current form state: ${JSON.stringify(readForm())}`,\n      ].join('\\n');\n      tracePrompt(systemPrompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    async unload() {\n      await vision.unload();\n    },\n  };\n};\n",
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
          diff: "@@ -1,4 +1,7 @@\n import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\n-import { promptApiRuntime } from '@soverius-ai/browser-models/prompt-api';\n+import {\n+  PromptApiEngine,\n+  promptApiRuntime,\n+} from '@soverius-ai/browser-models/prompt-api';\n import type { BindBookingActions, BookingContext } from './hikeModel';\n \n@@ -18,4 +21,6 @@\n   agent,\n ) => {\n+  const vision = new PromptApiEngine({ images: true });\n+\n   return {\n     async load(signal) {\n@@ -54,4 +59,23 @@\n       return answer;\n     },\n+    async readPassport(image, signal) {\n+      let text = '';\n+      for await (const chunk of vision.generate({\n+        images: [image],\n+        signal,\n+        messages: [\n+          {\n+            role: 'user',\n+            content:\n+              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n+          },\n+        ],\n+      }))\n+        text += chunk;\n+      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n+    },\n+    async unload() {\n+      await vision.unload();\n+    },\n   };\n };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt, readForm, updateHike, registerTool },\n  agent,\n) => {\n  const vision = new PromptApiEngine({ images: true });\n\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n      registerTool(updateHike, signal);\n    },\n    async reply(text) {\n      const systemPrompt = [\n        prompt,\n        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',\n        `Current form state: ${JSON.stringify(readForm())}`,\n      ].join('\\n');\n      tracePrompt(systemPrompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    async unload() {\n      await vision.unload();\n    },\n  };\n};\n",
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
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\n// Connect the agent and its reply during the live coding.\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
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
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt, readForm, updateHike, registerTool },\n  agent,\n) => {\n  const vision = new PromptApiEngine({ images: true });\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n      registerTool(updateHike, signal);\n    },\n    async reply(text) {\n      const systemPrompt = [\n        prompt,\n        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',\n        `Current form state: ${JSON.stringify(readForm())}`,\n      ].join('\\n');\n      tracePrompt(systemPrompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([vision.unload(), speech.unload()]);\n    },\n  };\n};\n",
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
          body: 'Show the user message and the speech trace. The transcript enters the same one-shot chat path as typed input. End here.',
        },
      ],
      files: [
        {
          path: 'src/hikeAgent.ts',
          diff: "@@ -22,4 +22,5 @@\n ) => {\n   const vision = new PromptApiEngine({ images: true });\n+  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n \n   return {\n@@ -75,6 +76,23 @@\n       return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n     },\n+    loadVoice: (signal) => speech.load({ signal }),\n+    async transcribe(clip, signal) {\n+      let text = '';\n+      for await (const chunk of speech.generate({\n+        audio: [clip],\n+        signal,\n+        messages: [\n+          {\n+            role: 'user',\n+            content:\n+              'Transcribe the audio in English. Return only the spoken words.',\n+          },\n+        ],\n+      }))\n+        text += chunk;\n+      return text.trim();\n+    },\n     async unload() {\n-      await vision.unload();\n+      await Promise.all([vision.unload(), speech.unload()]);\n     },\n   };\n",
          after:
            "import { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport {\n  PromptApiEngine,\n  promptApiRuntime,\n} from '@soverius-ai/browser-models/prompt-api';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\nexport const createAgent = ({ updateHike }: BookingContext) =>\n  new BrowserModelsAgent({\n    runtimes: [promptApiRuntime()],\n    compaction: false,\n    localTools: [updateHike],\n    maxSteps: 3,\n  });\n\nexport const bindBookingActions: BindBookingActions = (\n  { tracePrompt, readForm, updateHike, registerTool },\n  agent,\n) => {\n  const vision = new PromptApiEngine({ images: true });\n  const speech = new PromptApiEngine({ audio: true, languages: ['en'] });\n\n  return {\n    async load(signal) {\n      const result = await agent.prepare({ download: true, signal });\n      if (!result.ready) throw new Error('The chat model is unavailable.');\n      registerTool(updateHike, signal);\n    },\n    async reply(text) {\n      const systemPrompt = [\n        prompt,\n        'Call update_hike to save only fields explicitly provided in the latest message. Omit unspecified fields and never pick a default route. Use YYYY-MM-DD for dates. Confirm only the saved fields.',\n        `Current form state: ${JSON.stringify(readForm())}`,\n      ].join('\\n');\n      tracePrompt(systemPrompt);\n      agent.setMessages([\n        { id: crypto.randomUUID(), role: 'system', content: systemPrompt },\n        { id: crypto.randomUUID(), role: 'user', content: text },\n      ]);\n      let failure: string | undefined;\n      const { newMessages } = await agent.runAgent(\n        {},\n        {\n          onRunErrorEvent: ({ event }) => {\n            failure = event.message;\n          },\n        },\n      );\n      if (failure) throw new Error(failure);\n\n      const answer = newMessages\n        .filter((message) => message.role === 'assistant')\n        .map((message) => message.content?.trim())\n        .filter(Boolean)\n        .at(-1);\n      if (!answer) throw new Error('The model returned no response.');\n      return answer;\n    },\n    async readPassport(image, signal) {\n      let text = '';\n      for await (const chunk of vision.generate({\n        images: [image],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Read this passport. Return JSON only with givenName, surname, and birthDate in YYYY-MM-DD. Use null for unreadable fields.',\n          },\n        ],\n      }))\n        text += chunk;\n      return JSON.parse(text.trim().replace(/^```(?:json)?\\s*|\\s*```$/gi, ''));\n    },\n    loadVoice: (signal) => speech.load({ signal }),\n    async transcribe(clip, signal) {\n      let text = '';\n      for await (const chunk of speech.generate({\n        audio: [clip],\n        signal,\n        messages: [\n          {\n            role: 'user',\n            content:\n              'Transcribe the audio in English. Return only the spoken words.',\n          },\n        ],\n      }))\n        text += chunk;\n      return text.trim();\n    },\n    async unload() {\n      await Promise.all([vision.unload(), speech.unload()]);\n    },\n  };\n};\n",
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
        "import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';\nimport type { BindBookingActions, BookingContext } from './hikeModel';\n\nconst prompt =\n  'You are an assistant for booking hikes. We of the Scenic Valley Walk, which is easy and nice mountain views. The alternative is the Summit Ascent, which is challenging and requires hikers to be at least 18 years on the hike date.';\n\n// Connect the agent and its reply during the live coding.\nexport const createAgent:\n  ((context: BookingContext) => BrowserModelsAgent) | undefined = undefined;\nexport const bindBookingActions: BindBookingActions | undefined = undefined;\n",
      source: 'PRESENTER.md',
    },
  ],
};
