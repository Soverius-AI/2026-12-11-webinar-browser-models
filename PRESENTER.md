# Guided hike live-coding walkthrough

Start on `presenter/00-starter`. Run `npm run dev` and open the plain Vite URL in desktop Chrome. Keep the [presenter desk](/presenter/index.html) visible on your presenter screen. Each desk step has an excerpt of the edit, a complete copyable checkpoint, and a solution branch.

## 0. Start with the chat UI

Send a message. It appears under **You**. In `src/presenterModel.ts`, show the app’s interface:

```ts
export interface ChatModel {
  reply(message: string): Promise<string>;
}
```

Open `src/hikeAgent.ts`. Your system prompt is already in the file. The `createAgent` and `createPresenterModel` exports start as `undefined`. The app supplies the UI, form, validation, file picker, and microphone recorder.

## 1. Implement basic chat

Implement `createAgent` using `BrowserModelsAgent` and `promptApiRuntime()`. The `useBrowserAgent` hook keeps the instance for the lifetime of the app and passes it to `createPresenterModel`. Write `load()` to prepare it when you click **Load chat model**. In `reply(text)`, use the prewritten system prompt and the current user message with `setMessages()`, call `runAgent()`, and return the final assistant text. Pass the system prompt to `tracePrompt()` to show it in the app’s debugger.

Ask **Which hike is easier? Compare them in one sentence.** Show the input, reply, and debugger. The chat transcript stays visible. Each request supplies its own message pair.

## 2. Register the form tool

Use the supplied `updateHike` tool in `localTools`. Call `registerTool(updateHike, signal)` after preparing the agent to expose it through WebMCP when available. Add a short tool instruction and the result of `readForm()` to the current system prompt.

Say **My name is Alex Berger. I was born on June 15, 2009.** Show the tool arguments, the saved fields, and their highlights.

## 3. Implement passport image processing

Create an image-capable `PromptApiEngine` and implement `readPassport(image, signal)`. Send the uploaded file and an extraction prompt, collect the model’s JSON response, and return the parsed object. The app validates it before applying it.

Upload the specimen from the desk sidebar, then click **Read passport**. Show the preview and the three updated fields. The **Load sample passport** shortcut applies fixture values.

## 4. Implement voice transcription

Create a separate audio-capable `PromptApiEngine`. Implement `loadVoice()` and `transcribe(clip, signal)`. Send the audio with an English transcription prompt and return the spoken words.

Switch to **Voice**, click **Listen**, then say **Which hike is easier?** Show the transcribed text entering chat and the reply.

## Solution branches

| Checkpoint                | Branch                             |
| ------------------------- | ---------------------------------- |
| Text-only starter         | `presenter/00-starter`             |
| Async chat model          | `presenter/01-basic-chat`          |
| Tool calling              | `presenter/02-tool-calling`        |
| Passport image processing | `presenter/03-image-processing`    |
| Voice transcription       | `presenter/04-voice-transcription` |

The plain Vite URL runs whichever checkpoint is checked out. To recover during the webinar, copy the full file from the relevant desk step.
