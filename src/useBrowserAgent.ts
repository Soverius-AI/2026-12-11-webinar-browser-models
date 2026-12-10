import { useEffect, useState } from 'react';
import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';

export function useBrowserAgent(createAgent: () => BrowserModelsAgent) {
  const [agent] = useState(createAgent);

  useEffect(() => {
    return () => {
      void agent.unload().catch(() => {});
    };
  }, [agent]);

  return agent;
}
