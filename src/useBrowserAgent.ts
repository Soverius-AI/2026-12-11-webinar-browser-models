import { useEffect, useReducer, useState } from 'react';
import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';

export function useBrowserAgent(createAgent: () => BrowserModelsAgent) {
  const [agent] = useState(createAgent);
  const [, refresh] = useReducer((version: number) => version + 1, 0);

  useEffect(() => {
    const subscription = agent.subscribe({
      onMessagesChanged: refresh,
      onRunInitialized: refresh,
      onRunFinalized: refresh,
    });
    return () => {
      subscription.unsubscribe();
      void agent.unload().catch(() => {});
    };
  }, [agent]);

  return agent;
}
