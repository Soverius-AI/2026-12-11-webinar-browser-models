import type { LocalTool } from '@soverius-ai/browser-models';

export interface RegistrationFields {
  givenName: string;
  surname: string;
  birthDate: string;
  hikeDate: string;
  route: string;
  phone: string;
  guardianName: string;
}

export type PassportFields = Pick<
  RegistrationFields,
  'givenName' | 'surname' | 'birthDate'
>;

export type FieldName = keyof RegistrationFields;
export type Route = 'valley' | 'summit';

export interface TrainingCertificate {
  holder: string;
  course: string;
  provider: string;
  completed: string;
}

export interface FormState {
  values: RegistrationFields;
  hikeDate: string;
  route: string;
  passportDataReceived: boolean;
  ageOnHikeDate: number | null;
  missing: string[];
  errors: string[];
  complete: boolean;
}

export interface FormToolResult {
  values: RegistrationFields;
  passportDataReceived: boolean;
  ageOnHikeDate: number | null;
  certificateRequired: boolean;
  errors: string[];
  complete: boolean;
}

export type FormUpdateTool = Omit<
  LocalTool<Record<string, unknown>>,
  'execute'
> & {
  execute(
    args: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<FormToolResult | { error: string }>;
};

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface PassportPreview {
  url: string;
  label: string;
}

export type DebugBadgeKind =
  'system' | 'user' | 'assistant' | 'tool' | 'register';

export interface DebugEvent {
  id: string;
  kind: DebugBadgeKind;
  at: number;
  finishedAt?: number;
  /** Tool name, or a short label for the row. */
  title?: string;
  body: string;
  tokens?: number;
  meta?: string;
}

export interface AgentDebugInfo {
  id: string;
  kind: 'chat' | 'speech' | 'passport' | 'tools';
  label: string;
  ready: boolean;
  active: boolean;
  error?: string;
  session?: number;
  sessionReason?: string;
  engineId?: string;
  contextWindow?: number;
  promptTokens?: number;
  events: DebugEvent[];
  createdAt: number;
  updatedAt?: number;
}

export interface HikeDebugState {
  agents: AgentDebugInfo[];
}
