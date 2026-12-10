# Guided hike demo

From this folder, run `npm install` and `npm run dev`. The URL Vite prints opens the live-coding starter. Use `/?demo` for the finished booking demo and `/presenter/index.html` for the presenter desk. Use `npm run build` for a production build.

The talk is five branches. Open `/steps.html` beside the app. Each branch is the app at that step, and the page shows the code to add next.

- `01-text`
- `02-tools`
- `03-passport`
- `04-voice`
- `05-speech`

1. Load the sample passport and select Summit ascent on June 12, 2027. Alex is 17 and the route is blocked.
2. Select Scenic valley walk to see the guardian fields, or change the hike date to June 19 and select Summit ascent to see the certificate section.
3. Load the sample certificate and enter an emergency phone. Edit the passport name to see a certificate mismatch.

Guardian approval is represented as a demo status. The app has no booking backend.

## Browser assistant

Use a Chromium browser with the on-device Prompt API available. Click **Start** to hear the greeting and begin dictating. The assistant listens after each reply and sends your turn after a pause. You can also click **Stop and send** or **Pause voice chat**. Choose **Type instead** to type a request instead. Voice replies can use an installed local English speaking voice. The browser manages its model downloads and microphone permissions.

The project includes a package built from the local Browser Models checkout. The assistant uses its local tool interface to update the form. When native WebMCP is available, the page also registers the same form update operation with the browser. The sample documents remain fixed data.

Expand **Upload a passport photo instead**, choose an image, then select **Read passport** to extract given name, surname, and birth date with an image-capable Prompt API model. The image is processed on-device. Sample passport and certificate buttons are available for the scripted demo.

## Development checks

Run `npm run typecheck` to check the TypeScript source. Run `npm run format` to apply Prettier or `npm run format:check` to check formatting.
