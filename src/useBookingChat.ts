import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { useEffect, useState } from 'react';
import { createHikeModel } from './hikeModel';
import type {
  BindBookingActions,
  BookingContext,
  HikeModelOptions,
} from './hikeModel';
import type { Route } from './types';
import { useBrowserAgent } from './useBrowserAgent';

export interface BookingChatOptions extends HikeModelOptions {
  createAgent(context: BookingContext): BrowserModelsAgent;
  bindActions?: BindBookingActions;
  chooseRoute(route: Route): void;
}

export function useBookingChat({
  createAgent,
  bindActions,
  readState,
  applyFormUpdate,
  chooseRoute,
}: BookingChatOptions) {
  const [booking] = useState(() =>
    createHikeModel({ readState, applyFormUpdate }),
  );
  const agent = useBrowserAgent(() => createAgent(booking.context));
  const [actions] = useState(() => bindActions?.(booking.context));
  const [model] = useState(() => booking.connect(agent, actions));
  const [controller] = useState(() => new AbortController());
  const { signal } = controller;

  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const pending = agent.isRunning;
  const disabled = busy || pending;

  useEffect(() => {
    return () => {
      controller.abort();
      void actions?.unload?.().catch(() => {});
    };
  }, [actions, controller]);

  async function load() {
    setBusy(true);
    setStatus('Loading the on-device model…');
    try {
      await model.prepareChat(signal);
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
    return model.sendMessage(text, signal, options);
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
      hasTools: model.hasTools(),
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
