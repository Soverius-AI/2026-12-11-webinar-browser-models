# Guided hike live-coding walkthrough

Start on `presenter/00-starter`. Run `npm run dev` and open the plain Vite URL in desktop Chrome. Keep the [presenter desk](/presenter/index.html) visible on your presenter screen. Coding steps show the diff alongside a button to copy the full checkpoint.

## 0. Start with the chat UI

Type into the message box. The starter shows the composer, and Send becomes available after you connect and load the agent.

Open `src/hikeAgent.ts`. Your system prompt is already in the file. The `createAgent` and `bindBookingActions` exports start as `undefined`. The app supplies the chat UI, form, and validation. The passport and microphone components are ready to import when you reach those steps.

## 1. Implement basic chat

Implement `createAgent` using `BrowserModelsAgent` and `promptApiRuntime()`. Add the prewritten system prompt with `agent.addMessage()`, then return the instance. `BasicChat` keeps the instance mounted through `useBrowserAgent`. Click **Load chat model** to prepare the agent.

Show the composer in `src/assistant.tsx` and the two agent calls in `src/components/BasicChat.tsx`: `agent.addMessage()` and `agent.runAgent()`. Ask **Which hike is easier?** Follow up with **What views would I see on that one?** The same agent keeps both turns in its history, and the transcript reads from that history.

### Show it in Safari

Add `webLlmRuntime()` after `promptApiRuntime()` in the same `runtimes` array. The checkpoint uses Qwen3-0.6B with WebGPU and starts WebLLM in `src/web-llm.worker.ts`. Open the same localhost URL in Safari, click **Load chat model**, and ask the same route question. This step requires WebGPU. The browser downloads weights on first use, so rehearse on the same localhost URL before the webinar.

Use desktop Chrome for the passport and transcription steps, which still use the Prompt API.

### Log local AG-UI events in the Console

Add the following callback to the existing `agent.subscribe()` in `src/useBrowserAgent.ts`.

```ts
onEvent: ({ event }) => console.log('[AG-UI]', event.type, event),
```

In the Chrome Console, filter for `[AG-UI]` and ask **Which hike is easier?**. Show `RUN_STARTED`, `TEXT_MESSAGE_CONTENT`, and `RUN_FINISHED`. The console logs the events produced by the on-device agent.

## 2. Pass tools to the agent

`src/hikeModel.ts` defines `update_hike` with its input schema and an `execute()` function that validates and saves the fields. Open **Prebuilt tool definition** in the desk to see it.

Extend `createAgent` to accept `tools` and pass them to `localTools`. Add the short tool instruction to the system prompt.

Next, edit `src/useBookingChat.ts` and replace `useBrowserAgent(createAgent)` with `useBrowserAgent(() => createAgent([booking.updateHike]))`. That passes the form tool into the factory.

Open [Booking app](/booking) from the desk sidebar, click **Load chat model**, and send **My name is Alex Berger. I was born on June 15, 2009.** Show the saved fields and their brief highlights. The tool returns the updated form state after a successful call. The app also exposes it through WebMCP on supported browsers.

## 3. Implement passport image processing

Create an image-capable `PromptApiEngine` and implement `readPassport(image, signal)`. Send the uploaded file and an extraction prompt, collect the model’s JSON response, and return the parsed object. `usePassport` validates the extracted fields before applying them to the form.

In `src/components/BookingFeatures.tsx`, import `PassportOptions` from `./PassportOptions` and render `<PassportOptions chat={chat} apply={applyPassportData} />`.

Upload the specimen from the desk sidebar, then click **Read passport**. Show the preview and the three updated fields. The **Load sample passport** shortcut applies fixture values.

## 4. Implement voice transcription

Create a separate audio-capable `PromptApiEngine`. Implement `loadVoice()` and `transcribe(clip, signal)`. Send the audio with an English transcription prompt and return the spoken words. `useVoiceChat` sends the transcript through the same chat path as typed input.

In the same component, import `VoiceControls` from `./VoiceControls` and place `<VoiceControls chat={chat} />` above the passport upload. Use a fragment to return both.

Click **Listen** below the chat, then say **Which hike is easier?** Show the transcribed text entering chat and the reply.

## Solution branches

| Checkpoint                | Branch                             |
| ------------------------- | ---------------------------------- |
| Text-only starter         | `presenter/00-starter`             |
| Async chat model          | `presenter/01-basic-chat`          |
| Tool calling              | `presenter/02-tool-calling`        |
| Passport image processing | `presenter/03-image-processing`    |
| Voice transcription       | `presenter/04-voice-transcription` |

Use the plain Vite URL for the starter and Basic Chat. Use `/booking` from Tool Calling onward. To recover during the webinar, copy the full files from the relevant desk step.
