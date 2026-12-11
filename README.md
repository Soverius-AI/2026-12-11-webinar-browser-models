# Guided hike demo

Run `npm install` and `npm run dev`, then open the URL Vite prints. The `main` and `presenter/00-starter` branches start with an editable registration form and a chat composer. Each solution branch adds the next capability at the same URL. Switch to `presenter/04-voice-transcription` for the complete demo.

Open `/presenter/index.html` for the presenter desk. See [PRESENTER.md](PRESENTER.md) for the branch list, live-coding steps, and sample prompts. Desktop Chrome uses the on-device Prompt API. The Safari walkthrough uses WebLLM for chat and Transformers.js for the passport scan.

## Development checks

Run `npm run typecheck` to check the TypeScript source. Run `npm run format` to apply Prettier or `npm run format:check` to check formatting.
