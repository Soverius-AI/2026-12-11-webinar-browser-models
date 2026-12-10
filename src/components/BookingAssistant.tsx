import type { BrowserModelsAgent } from '@soverius-ai/browser-models/agent';
import { useEffect, useState } from 'react';
import {
  HikeAssistant,
  sendAgentMessage,
  useAgentMessages,
} from '../assistant';
import { createHikeModel } from '../hikeModel';
import type {
  BindBookingActions,
  BookingContext,
  HikeModelOptions,
} from '../hikeModel';
import type { HikeDebugState, Route } from '../types';
import { useBrowserAgent } from '../useBrowserAgent';
import { useVoiceChat } from '../useVoiceChat';
import { AgentDebugPanel } from './AgentDebugPanel';
import { PassportOptions } from './PassportOptions';
import { RouteSuggestions } from './RouteSuggestions';
import { VoiceControls } from './VoiceControls';

interface BookingAssistantProps extends HikeModelOptions {
  createAgent(context: BookingContext): BrowserModelsAgent;
  bindActions?: BindBookingActions;
  chooseRoute(route: Route): void;
}

export function BookingAssistant({
  createAgent,
  bindActions,
  readState,
  applyFormUpdate,
  applyPassportData,
  chooseRoute,
}: BookingAssistantProps) {
  const [debug, setDebug] = useState<HikeDebugState>({ agents: [] });
  const [booking] = useState(() =>
    createHikeModel({
      readState,
      applyFormUpdate,
      applyPassportData,
      onDebugChange: setDebug,
    }),
  );
  const agent = useBrowserAgent(() => createAgent(booking.context));
  const [model] = useState(() =>
    booking.connect(agent, bindActions?.(booking.context)),
  );
  const [controller] = useState(() => new AbortController());
  const { signal } = controller;

  const messages = useAgentMessages(agent);
  const pending = agent.isRunning;

  function send(
    content: string,
    { visible = true, notification = false } = {},
  ) {
    const message = {
      id: crypto.randomUUID(),
      role: 'user' as const,
      content,
      metadata: { hideFromChat: !visible },
    };
    return model.traceTurn(message, signal, notification, (context) =>
      sendAgentMessage(agent, message, context),
    );
  }
  const voice = useVoiceChat({
    enabled: model.canTranscribe,
    signal,
    prepare: model.prepareVoice,
    transcribe: model.transcribe,
    send,
  });

  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [status, setStatus] = useState('');
  const actionsDisabled = busy || pending || (voice.busy && !voice.recording);

  useEffect(() => {
    return () => {
      controller.abort();
      void model.unload().catch(() => {});
    };
  }, [controller, model]);

  async function prepareChat() {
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

  async function selectRoute(route: Route) {
    if (actionsDisabled) return;
    voice.pause('');
    chooseRoute(route);
    setBusy(true);
    setStatus('');
    try {
      const name = route === 'valley' ? 'Scenic Valley Walk' : 'Summit Ascent';
      const answer = await send(`Select route: ${name}`, {
        notification: true,
      });
      if (voiceMode) {
        await voice.play(answer);
        await voice.listen();
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="assistant-stack">
      <section className="card chat-panel" aria-label="Assistant">
        <div className="assistant-heading">
          <span aria-hidden="true">✦</span>
          <h2>Hike assistant</h2>
        </div>
        {model.canTranscribe && (
          <div className="mode-toggle" role="group" aria-label="Chat mode">
            <button
              type="button"
              className={!voiceMode ? 'mode-active' : undefined}
              aria-pressed={!voiceMode}
              disabled={actionsDisabled}
              onClick={() => {
                voice.pause('');
                setVoiceMode(false);
              }}
            >
              Text
            </button>
            <button
              type="button"
              className={voiceMode ? 'mode-active' : undefined}
              aria-pressed={voiceMode}
              disabled={actionsDisabled}
              onClick={() => setVoiceMode(true)}
            >
              Voice
            </button>
          </div>
        )}
        {!ready && (
          <button
            type="button"
            className="voice-primary"
            disabled={busy}
            onClick={prepareChat}
          >
            Load chat model
          </button>
        )}
        {ready && model.hasTools() && (
          <RouteSuggestions chooseRoute={selectRoute} />
        )}
        {ready && voiceMode && (
          <VoiceControls voice={voice} disabled={busy || pending} />
        )}
        {status && (
          <p className="status" role="status">
            {status}
          </p>
        )}
        {voiceMode && voice.status && (
          <p className="status" role="status">
            {voice.status}
          </p>
        )}
        <HikeAssistant
          messages={messages}
          send={send}
          pending={pending}
          disabled={busy || voice.busy}
          showComposer={ready && !voiceMode}
        />
        {ready && model.canReadPassport && (
          <PassportOptions
            disabled={actionsDisabled}
            pauseVoice={() => voice.pause('')}
            setBusy={setBusy}
            loadSample={(fields) => {
              applyPassportData(fields);
              model.recordSamplePassport(fields);
            }}
            read={(file) => model.readPassport(file, signal)}
            onSaved={async () => {
              const answer = await send(
                'The passport photo was read and its details were saved in the form.',
                { visible: false, notification: true },
              );
              if (voiceMode) {
                await voice.play(answer);
                await voice.resume();
              }
            }}
            addReply={(content) =>
              agent.addMessage({
                id: crypto.randomUUID(),
                role: 'assistant',
                content,
              })
            }
          />
        )}
      </section>
      <AgentDebugPanel debug={debug} />
    </div>
  );
}
