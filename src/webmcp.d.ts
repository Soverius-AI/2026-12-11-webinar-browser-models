import type { JsonSchema } from '@soverius-ai/browser-models';

interface ModelContext {
  registerTool(
    tool: {
      name: string;
      description: string;
      inputSchema?: JsonSchema;
      execute(
        input: Record<string, unknown>,
      ): Promise<{ content: { type: 'text'; text: string }[] }>;
    },
    options: { signal: AbortSignal },
  ): unknown;
}

declare global {
  interface Navigator {
    modelContext?: ModelContext;
  }

  interface Document {
    modelContext?: ModelContext;
  }
}
