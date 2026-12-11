import { useEffect, useState } from 'react';
import type { LocalTool } from '@soverius-ai/browser-models';
import { createHikeModel } from './hikeModel';
import type {
  BindBookingActions,
  CreateAgent,
  HikeModelOptions,
} from './hikeModel';
import type { Route } from './types';
import { useBrowserAgent } from './useBrowserAgent';

export interface BookingChatOptions extends HikeModelOptions {
  createAgent: CreateAgent;
  bindActions?: BindBookingActions;
  chooseRoute(route: Route): void;
}

export function useBookingChat({
  createAgent,
  bindActions,
  applyFormUpdate,
  chooseRoute,
}: BookingChatOptions) {
  const [booking] = useState(() => createHikeModel({ applyFormUpdate }));
  const tools: readonly LocalTool[] = [booking.updateHike];
  const hasTools = tools.length > 0;
  const agent = useBrowserAgent(() =>
    hasTools ? createAgent(tools) : createAgent(),
  );
  const [actions] = useState(() => bindActions?.());
  const [controller] = useState(() => new AbortController());
  const { signal } = controller;

  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const pending = agent.isRunning;
  const disabled = busy || pending;

  useEffect(() => {
    if (hasTools) booking.registerWebMcpTool(signal);
    return () => {
      controller.abort();
      void actions?.unload?.().catch(() => {});
    };
  }, [actions, booking, controller, hasTools, signal]);

  async function load() {
    setBusy(true);
    setStatus('Loading the on-device model…');
    try {
      const { ready } = await agent.prepare({ download: true, signal });
      if (!ready) throw new Error('The chat model is unavailable.');
      setReady(true);
      setStatus('');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  function send(
    text: string,
    options?: { visible?: boolean; notification?: boolean },
  ) {
    return booking.sendMessage(agent, text, signal, options);
  }

  function sendText(text: string) {
    setStatus('');
    void send(text).catch((error: unknown) =>
      setStatus(error instanceof Error ? error.message : String(error)),
    );
  }

  async function selectRoute(route: Route) {
    if (disabled) return;
    chooseRoute(route);
    setBusy(true);
    setStatus('');
    try {
      const name = route === 'valley' ? 'Scenic Valley Walk' : 'Summit Ascent';
      await send(`Select route: ${name}`, { notification: true });
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return {
    assistant: {
      agent,
      disabled,
      hasTools,
      load,
      pending,
      ready,
      selectRoute,
      sendText,
      status,
    },
    actions,
    send,
    setBusy,
    signal,
  };
}

export type BookingChat = ReturnType<typeof useBookingChat>;
