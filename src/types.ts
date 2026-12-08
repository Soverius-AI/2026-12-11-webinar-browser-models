import type { LocalTool } from '@soverius-ai/browser-models';

export interface RegistrationFields {
  givenName: string;
  surname: string;
  birthDate: string;
  hikeDate: string;
  route: string;
  phone: string;
  guardianName: string;
  guardianEmail: string;
}

export type FieldName = keyof RegistrationFields;
export type Route = 'valley' | 'summit';

export interface TrainingCertificate {
  holder: string;
  course: string;
  provider: string;
  completed: string;
}

export interface FormState {
  hikeDate: string;
  route: string;
  ageOnHikeDate: number | null;
  missing: string[];
  errors: string[];
}

export type FormUpdateTool = Omit<
  LocalTool<Record<string, unknown>>,
  'execute'
> & {
  execute(
    args: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<FormState | { error: string }>;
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
