import type { DebugBadgeKind } from '../types';

interface DebugBadgeProps {
  kind: DebugBadgeKind;
  children?: string;
}

const labels: Record<DebugBadgeKind, string> = {
  system: 'system',
  user: 'user',
  assistant: 'assistant',
  tool: 'tool',
  register: 'register',
};

export function DebugBadge({ kind, children }: DebugBadgeProps) {
  return (
    <span className={`debug-badge debug-badge-${kind}`}>
      {children ?? labels[kind]}
    </span>
  );
}
