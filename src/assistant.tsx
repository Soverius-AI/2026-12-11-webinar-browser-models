import type { ChangeEvent, FormEvent } from 'react';
import type {
  ChatMessage,
  HikeDebugState,
  PassportPreview,
  Route,
} from './types';
import { useEffect, useRef, useState } from 'react';
import { createHikeModel, message } from './hikeModel';
import type { HikeModelOptions } from './hikeModel';
import samplePassportUrl from './assets/sample-passport.png';
import { AgentDebugPanel } from './components/AgentDebugPanel';
import { Conversation } from './components/Conversation';
import { PassportOptions } from './components/PassportOptions';
import { RouteSuggestions } from './components/RouteSuggestions';

interface HikeAssistantProps extends HikeModelOptions {
  showRouteSuggestions: boolean;
  chooseRoute(route: Route): void;
}

function findEnglishVoice(synth: SpeechSynthesis, signal: AbortSignal) {
  const localEnglish = () =>
    synth
      .getVoices()
      .find((voice) => voice.localService && voice.lang.startsWith('en'));
  const available = localEnglish();
  if (available || signal.aborted) return Promise.resolve(available);

  return new Promise<SpeechSynthesisVoice | undefined>((resolve) => {
    const finish = (voice?: SpeechSynthesisVoice) => {
      clearTimeout(timeout);
      synth.removeEventListener('voiceschanged', check);
      signal.removeEventListener('abort', abort);
      resolve(voice);
    };
    const check = () => {
      const voice = localEnglish();
      if (voice) finish(voice);
    };
    const abort = () => finish();
    const timeout = setTimeout(() => finish(localEnglish()), 2500);
    synth.addEventListener('voiceschanged', check);
    signal.addEventListener('abort', abort, { once: true });
    check();
  });
}

function speakReply(
  synth: SpeechSynthesis,
  utterance: SpeechSynthesisUtterance,
  signal: AbortSignal,
) {
  return new Promise<string | undefined>((resolve) => {
    const finish = (error?: string) => {
      clearTimeout(timeout);
      signal.removeEventListener('abort', cancel);
      utterance.onend = null;
      utterance.onerror = null;
      resolve(error);
    };
    const cancel = () => {
      finish('canceled');
      synth.cancel();
    };
    const timeout = setTimeout(() => {
      finish('timeout');
      synth.cancel();
    }, 30_000);
    utterance.onend = () => finish();
    utterance.onerror = ({ error }) => finish(error);
    signal.addEventListener('abort', cancel, { once: true });
    synth.speak(utterance);
  });
}

function detectPause(stream: MediaStream, onPause: () => void) {
  const AudioContext = window.AudioContext;
  if (!AudioContext) return () => {};
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  let lastSpeech = 0;
  let speechFrames = 0;
  const interval = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    const volume = Math.sqrt(
      samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length,
    );
    if (volume >= 0.02) {
      speechFrames++;
      lastSpeech = performance.now();
    } else if (speechFrames >= 3 && performance.now() - lastSpeech >= 1500) {
      clearInterval(interval);
      onPause();
    }
  }, 50);
  void context.resume().catch(() => {});
  return () => {
    clearInterval(interval);
    void context.close().catch(() => {});
  };
}

function passportReport(fields: Record<string, string>) {
  const seen = [
    fields.givenName && `given name ${fields.givenName}`,
    fields.surname && `surname ${fields.surname}`,
    fields.birthDate && `birth date ${fields.birthDate}`,
  ].filter((part): part is string => Boolean(part));
  const list =
    seen.length < 2
      ? seen[0]
      : `${seen.slice(0, -1).join(', ')} and ${seen.at(-1)}`;
  return `I read ${list} on the passport and put that into the form.`;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function HikeAssistant({
  readState,
  applyFormUpdate,
  showRouteSuggestions,
  chooseRoute,
  applyPassportData,
  setup,
}: HikeAssistantProps) {
  const [debug, setDebug] = useState<HikeDebugState>({ agents: [] });
  const [model] = useState(() =>
    createHikeModel({
      readState,
      applyFormUpdate,
      applyPassportData,
      setup,
      onDebugChange: setDebug,
    }),
  );
  const capture = useRef<{ recorder: MediaRecorder; release(): void } | null>(
    null,
  );
  const lifetime = useRef(new AbortController());
  const transcript = useRef<ChatMessage[]>([]);
  const hiddenMessageIds = useRef(new Set<string>());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'text' | 'voice'>('text');
  const [voiceReady, setVoiceReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speak, setSpeak] = useState(true);
  const [status, setStatus] = useState('');
  const chatOnly = setup !== undefined && !setup.chat;
  const voiceMode = mode === 'voice';
  const [passportImage, setPassportImage] = useState<File | null>(null);
  const passportInput = useRef<HTMLInputElement | null>(null);
  const [passportPreview, setPassportPreview] =
    useState<PassportPreview | null>(null);
  const log = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    if (!chatOnly) model.registerTools(controller.signal);
    if (!setup || setup.voice) window.speechSynthesis?.getVoices();
    return () => {
      controller.abort();
      capture.current?.release();
      void model.unload().catch(() => {});
      window.speechSynthesis?.cancel();
    };
  }, [chatOnly, model, setup]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!passportPreview?.url.startsWith('blob:')) return;
    return () => URL.revokeObjectURL(passportPreview.url);
  }, [passportPreview]);

  async function askModel(notice: string, { visible = false } = {}) {
    const signal = lifetime.current.signal;
    if (!ready) {
      setStatus('Loading the on-device model…');
      await model.prepareChat(signal);
      setReady(true);
    }
    const userMessage = message('user', notice);
    if (!visible) hiddenMessageIds.current.add(userMessage.id);
    setStatus('Updating the assistant…');
    const answer = await model.reply(userMessage, signal, true);
    transcript.current = [
      ...transcript.current,
      userMessage,
      message('assistant', answer),
    ];
    setMessages(transcript.current);
    setStatus('');
    await speakAloud(answer);
  }

  async function ensureAgent(withVoice: boolean) {
    const signal = lifetime.current.signal;
    setStatus(
      withVoice
        ? 'Preparing voice chat on this device…'
        : 'Loading the on-device model…',
    );
    const [chat, voice] = await Promise.allSettled([
      ready ? Promise.resolve() : model.prepareChat(signal),
      withVoice && !voiceReady ? model.prepareVoice(signal) : Promise.resolve(),
    ]);
    if (chat.status === 'fulfilled') setReady(true);
    if (withVoice && voice.status === 'fulfilled') setVoiceReady(true);
    if (chat.status === 'rejected') throw chat.reason;
    if (withVoice && voice.status === 'rejected') {
      setStatus(
        `Voice unavailable. ${voice.reason.message} You can still type a message.`,
      );
      return false;
    }
    setStatus('');
    return withVoice ? voice.status === 'fulfilled' : true;
  }

  async function startPresenterChat() {
    setBusy(true);
    try {
      await ensureAgent(false);
    } catch (error) {
      setStatus(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function chooseMode(next: 'text' | 'voice') {
    if (next === mode) return;
    if (next === 'text') stopListening('Switched to text chat.');
    setMode(next);
    if (next === 'voice' && ready && !voiceReady) {
      void ensureAgent(true).catch((error) => setStatus(errorMessage(error)));
    }
  }

  async function selectRoute(route: Route) {
    if (busy && !recording) return;
    const canUseVoice =
      voiceMode &&
      typeof navigator.mediaDevices?.getUserMedia === 'function' &&
      typeof window.MediaRecorder === 'function';
    chooseRoute(route);
    stopListening();
    setBusy(true);
    try {
      const listen = await ensureAgent(canUseVoice);
      const routeName =
        route === 'valley' ? 'Scenic Valley Walk' : 'Summit Ascent';
      await askModel(`Select route: ${routeName}`, { visible: true });
      if (listen && voiceMode && !lifetime.current.signal.aborted)
        void record();
      else setBusy(false);
    } catch (error) {
      setStatus(errorMessage(error));
      setBusy(false);
    }
  }

  async function notifyPassportFilled() {
    await askModel(
      'The passport photo was read and its details were saved in the form.',
    );
  }

  async function showSamplePassport() {
    if (busy && !recording) return;
    const listen = voiceMode && voiceReady;
    stopListening();
    setPassportImage(null);
    if (passportInput.current) passportInput.current.value = '';
    setPassportPreview({
      url: samplePassportUrl,
      label: 'Sample passport',
    });
    const fields = {
      givenName: 'Alex',
      surname: 'Berger',
      birthDate: '2009-06-15',
    };
    applyPassportData(fields);
    model.recordSamplePassport(fields);
    setBusy(true);
    try {
      await notifyPassportFilled();
      if (listen && !lifetime.current.signal.aborted) void record();
      else setBusy(false);
    } catch (error) {
      const report = passportReport(fields);
      transcript.current = [
        ...transcript.current,
        message('assistant', report),
      ];
      setMessages(transcript.current);
      setStatus(`Could not update the assistant. ${errorMessage(error)}`);
      setBusy(false);
    }
  }

  function selectPassport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file) stopListening();
    setPassportImage(file);
    setPassportPreview(
      file && {
        url: URL.createObjectURL(file),
        label: 'Uploaded passport photo',
      },
    );
    setStatus('');
  }

  async function readPassport() {
    if (!passportImage || (busy && !recording)) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(passportImage.type) ||
      passportImage.size > 10 * 1024 * 1024
    ) {
      setStatus('Choose a JPEG, PNG, or WebP image under 10 MB.');
      return;
    }

    const listen = voiceMode && voiceReady;
    stopListening();
    setBusy(true);
    setStatus('Preparing passport reading on this device…');
    try {
      await model.readPassport(passportImage, lifetime.current.signal, () => {
        setStatus('Reading your passport image…');
      });
      setPassportImage(null);
      if (passportInput.current) passportInput.current.value = '';
      await notifyPassportFilled();
      if (listen && !lifetime.current.signal.aborted) void record();
      else setBusy(false);
    } catch (error) {
      setStatus(`Could not read the passport. ${errorMessage(error)}`);
      setBusy(false);
    }
  }

  async function speakAloud(answer: string) {
    if (!speak || !voiceMode || !window.speechSynthesis) return;
    const signal = lifetime.current.signal;
    const voice = await findEnglishVoice(window.speechSynthesis, signal);
    if (signal.aborted) return;
    if (!voice) {
      setStatus(
        'Chrome did not report an on-device English voice. The reply is available in chat.',
      );
      return;
    }
    const utterance = new SpeechSynthesisUtterance(answer);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    setStatus('Speaking…');
    const error = await speakReply(window.speechSynthesis, utterance, signal);
    if (!signal.aborted) {
      setStatus(error ? `Chrome could not play the reply (${error}).` : '');
    }
  }

  async function respond(text: string, voiceTurn = false) {
    const userMessage = message('user', text);
    setMessages([...transcript.current, userMessage]);
    try {
      const answer = await model.reply(userMessage, lifetime.current.signal);
      transcript.current = [
        ...transcript.current,
        userMessage,
        message('assistant', answer),
      ];
      setMessages(transcript.current);
      if (voiceTurn) await speakAloud(answer);
    } catch (error) {
      setMessages(transcript.current);
      setDraft(text);
      throw error;
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || (!ready && !chatOnly) || busy || recording) return;
    setDraft('');
    if (chatOnly) {
      transcript.current = [...transcript.current, message('user', text)];
      setMessages(transcript.current);
      return;
    }
    setBusy(true);
    setStatus('');
    try {
      await respond(text);
    } catch (error) {
      setStatus(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function record() {
    setBusy(true);
    setStatus('Waiting for microphone access…');
    const signal = lifetime.current.signal;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopDetecting: (() => void) | undefined;
    function release() {
      clearTimeout(timer);
      stopDetecting?.();
      stream?.getTracks().forEach((track) => track.stop());
      capture.current = null;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      signal.throwIfAborted();
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      capture.current = { recorder, release };
      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      recorder.onerror = () => {
        release();
        setRecording(false);
        setBusy(false);
        setStatus('Recording failed. Try again or type your message.');
      };
      recorder.onstop = async () => {
        if (capture.current?.recorder !== recorder) return;
        release();
        if (signal.aborted) return;
        setRecording(false);
        setStatus('Transcribing on this device…');
        let listen = false;
        try {
          const clip = new Blob(chunks, {
            type: recorder.mimeType || chunks[0]?.type,
          });
          if (!clip.size) throw new Error('No audio was captured.');
          const text = await model.transcribe(clip);
          setStatus('');
          await respond(text, true);
          listen = true;
        } catch (error) {
          setStatus(`Voice turn failed. ${errorMessage(error)}`);
        } finally {
          if (listen && !signal.aborted) void record();
          else setBusy(false);
        }
      };
      recorder.start();
      setRecording(true);
      setStatus('Listening…');
      const sendRecording = () => {
        if (recorder.state === 'recording') recorder.stop();
      };
      timer = setTimeout(
        () => stopListening('Listening paused. Select Start to continue.'),
        30_000,
      );
      try {
        stopDetecting = detectPause(stream, sendRecording);
      } catch {
        // Stop and send remains available if audio analysis cannot start.
      }
    } catch (error) {
      release();
      setBusy(false);
      if (!signal.aborted)
        setStatus(`Voice unavailable. ${errorMessage(error)}`);
    }
  }

  function stopListening(status = 'Voice chat paused.') {
    const current = capture.current;
    if (!current) return;
    current.release();
    if (current.recorder.state === 'recording') current.recorder.stop();
    setRecording(false);
    setBusy(false);
    setStatus(status);
  }

  return (
    <div className="assistant-stack">
      <section
        className="card chat-panel"
        aria-label={chatOnly ? 'Chat' : 'Assistant'}
      >
        <div className="assistant-heading">
          <span aria-hidden="true">✦</span>
          <h2>{chatOnly ? 'Hike chat' : 'Hike assistant'}</h2>
        </div>
        {(!setup || setup.voice) && (
          <div className="mode-toggle" role="group" aria-label="Chat mode">
            <button
              type="button"
              className={mode === 'text' ? 'mode-active' : undefined}
              aria-pressed={mode === 'text'}
              disabled={busy && !recording}
              onClick={() => chooseMode('text')}
            >
              Text
            </button>
            <button
              type="button"
              className={mode === 'voice' ? 'mode-active' : undefined}
              aria-pressed={mode === 'voice'}
              disabled={busy && !recording}
              onClick={() => chooseMode('voice')}
            >
              Voice
            </button>
          </div>
        )}
        {setup?.chat && !ready ? (
          <button
            type="button"
            className="voice-primary"
            disabled={busy}
            onClick={startPresenterChat}
          >
            Load chat model
          </button>
        ) : !setup ? (
          <p className="route-intro">Choose a hike to start.</p>
        ) : null}
        {showRouteSuggestions && (!setup || (ready && setup.tools)) && (
          <RouteSuggestions chooseRoute={selectRoute} />
        )}
        {ready && voiceMode && (
          <div className="voice-controls">
            <button
              type="button"
              className="voice-primary"
              disabled={
                !recording &&
                (busy ||
                  !navigator.mediaDevices?.getUserMedia ||
                  !window.MediaRecorder)
              }
              onClick={
                recording
                  ? () => capture.current?.recorder.stop()
                  : () => {
                      void (async () => {
                        try {
                          if (!(await ensureAgent(true))) return;
                          await record();
                        } catch (error) {
                          setStatus(errorMessage(error));
                          setBusy(false);
                        }
                      })();
                    }
              }
            >
              {recording ? 'Stop and send' : 'Listen'}
            </button>
            {recording && (
              <button type="button" onClick={() => stopListening()}>
                Pause voice chat
              </button>
            )}
            <label className="speak-option">
              <input
                type="checkbox"
                checked={speak}
                onChange={(event) => setSpeak(event.target.checked)}
              />
              Read replies aloud
            </label>
          </div>
        )}
        {status && (
          <p className="status" role="status">
            {status}
          </p>
        )}
        <Conversation
          logRef={log}
          messages={messages.filter(
            (item) => !hiddenMessageIds.current.has(item.id),
          )}
        />
        {(ready || chatOnly) && !voiceMode && (
          <form className="composer" onSubmit={send}>
            <label>
              Message{' '}
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Type a message"
                disabled={busy}
              />
            </label>
            <button type="submit" disabled={busy || !draft.trim()}>
              Send
            </button>
          </form>
        )}
        {ready && (!setup || setup.passport) && (
          <PassportOptions
            busy={busy && !recording}
            passportInput={passportInput}
            passportImage={passportImage}
            passportPreview={passportPreview}
            showSamplePassport={showSamplePassport}
            selectPassport={selectPassport}
            readPassport={readPassport}
          />
        )}
      </section>
      {!chatOnly && <AgentDebugPanel debug={debug} />}
    </div>
  );
}
