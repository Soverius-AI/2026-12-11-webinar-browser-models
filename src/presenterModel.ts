import type { LocalTool } from '@soverius-ai/browser-models';
import type { FormToolResult } from './types';

export interface ChatModel {
  reply(message: string): Promise<string>;
}

export interface PresenterModel extends ChatModel {
  load?(signal: AbortSignal): Promise<void>;
  readPassport?(image: File, signal: AbortSignal): Promise<unknown>;
  loadVoice?(signal: AbortSignal): Promise<void>;
  transcribe?(clip: Blob, signal: AbortSignal): Promise<string>;
  unload?(): Promise<void>;
}

export interface PresenterContext {
  readForm(): FormToolResult;
  updateHike: LocalTool;
  registerTool(tool: LocalTool, signal: AbortSignal): void;
  tracePrompt(prompt: string): void;
}

export type CreatePresenterModel = (
  context: PresenterContext,
) => PresenterModel;
