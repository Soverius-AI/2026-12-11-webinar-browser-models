import { useEffect, useState } from 'react';
import type { CreatePresenterAgent, PresenterContext } from './presenterModel';

export function useBrowserAgent(
  createAgent: CreatePresenterAgent,
  context: PresenterContext,
) {
  const [agent] = useState(() => createAgent(context));

  useEffect(() => {
    return () => {
      void agent.unload().catch(() => {});
    };
  }, [agent]);

  return agent;
}
