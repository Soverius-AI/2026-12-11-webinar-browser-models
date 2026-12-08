import type { ChangeEvent, FormEvent } from 'react';
import type { ChatMessage, PassportPreview, Route } from './types';
import { useEffect, useRef, useState } from 'react';
import { createHikeModel, message } from './hikeModel';
import type { HikeModelOptions } from './hikeModel';
import { Conversation } from './components/Conversation';
import { PassportOptions } from './components/PassportOptions';
import { RouteSuggestions } from './components/RouteSuggestions';

const greeting = `Hi! I'm your hike assistant. I can explain the routes, help you compare them, and fill in the registration when you’re ready to book. What would you like to know?`;

interface HikeAssistantProps extends HikeModelOptions {
  showRouteSuggestions: boolean;
  chooseRoute(route: Route): void;
  loadSamplePassport(): void;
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

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function HikeAssistant({
  readState,
  applyFormUpdate,
  showRouteSuggestions,
  chooseRoute,
  loadSamplePassport,
}: HikeAssistantProps) {
  const [model] = useState(() =>
    createHikeModel({ readState, applyFormUpdate }),
  );
  const capture = useRef<{ recorder: MediaRecorder; release(): void } | null>(
    null,
  );
  const lifetime = useRef(new AbortController());
  const transcript = useRef<ChatMessage[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speak, setSpeak] = useState(true);
  const [status, setStatus] = useState('');
  const [passportImage, setPassportImage] = useState<File | null>(null);
  const passportInput = useRef<HTMLInputElement | null>(null);
  const [passportPreview, setPassportPreview] =
    useState<PassportPreview | null>(null);
  const log = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    model.registerTools(controller.signal);
    window.speechSynthesis?.getVoices();
    return () => {
      controller.abort();
      capture.current?.release();
      void model.unload().catch(() => {});
      window.speechSynthesis?.cancel();
    };
  }, [model]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!passportPreview?.url.startsWith('blob:')) return;
    return () => URL.revokeObjectURL(passportPreview.url);
  }, [passportPreview]);

  function showSamplePassport() {
    stopListening();
    setPassportImage(null);
    if (passportInput.current) passportInput.current.value = '';
    setPassportPreview({
      url: '/sample-passport.png',
      label: 'Sample passport',
    });
    setStatus('');
    loadSamplePassport();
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

    stopListening();
    setBusy(true);
    setStatus('Preparing passport reading on this device…');
    try {
      const count = await model.readPassport(
        passportImage,
        lifetime.current.signal,
        () => {
          setStatus('Reading your passport image…');
        },
      );
      setPassportImage(null);
      if (passportInput.current) passportInput.current.value = '';
      setStatus(
        count === 3
          ? 'Passport details filled in. Please check them before continuing.'
          : 'I filled in what I could read. Please check the details and enter any missing fields.',
      );
    } catch (error) {
      setStatus(`Could not read the passport. ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  }

  async function activate(withVoice: boolean) {
    let listen = false;
    setBusy(true);
    setStatus(
      withVoice
        ? 'Preparing voice chat on this device…'
        : 'Loading the on-device model…',
    );
    try {
      const signal = lifetime.current.signal;
      const [chat, voice] = await Promise.allSettled([
        ready ? Promise.resolve() : model.prepareChat(signal),
        withVoice && !voiceReady
          ? model.prepareVoice(signal)
          : Promise.resolve(),
      ]);
      if (chat.status === 'fulfilled') setReady(true);
      if (withVoice && voice.status === 'fulfilled') setVoiceReady(true);
      if (chat.status === 'rejected') throw chat.reason;
      if (voice.status === 'rejected') {
        setStatus(
          `Voice unavailable. ${voice.reason.message} You can still type a message.`,
        );
      } else setStatus('');
      listen = withVoice && voice.status === 'fulfilled';
    } catch (error) {
      setStatus(`Could not start the assistant. ${errorMessage(error)}`);
    } finally {
      if (listen && !lifetime.current.signal.aborted) void record();
      else setBusy(false);
    }
  }

  async function respond(text: string, voiceTurn = false) {
    const userMessage = message('user', text);
    setMessages([...transcript.current, userMessage]);
    try {
      const answer = await model.reply(
        userMessage,
        transcript.current,
        lifetime.current.signal,
      );
      transcript.current = [
        ...transcript.current,
        userMessage,
        message('assistant', answer),
      ];
      setMessages(transcript.current);
      if (voiceTurn && speak && window.speechSynthesis) {
        const signal = lifetime.current.signal;
        const voice = await findEnglishVoice(window.speechSynthesis, signal);
        if (signal.aborted) return;
        if (voice) {
          const utterance = new SpeechSynthesisUtterance(answer);
          utterance.voice = voice;
          utterance.lang = voice.lang;
          setStatus('Speaking…');
          const error = await speakReply(
            window.speechSynthesis,
            utterance,
            signal,
          );
          if (!signal.aborted) {
            setStatus(
              error ? `Chrome could not play the reply (${error}).` : '',
            );
          }
        } else {
          setStatus(
            'Chrome did not report an on-device English voice. The reply is available in chat.',
          );
        }
      }
    } catch (error) {
      setMessages(transcript.current);
      setDraft(text);
      throw error;
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !ready || busy || recording) return;
    setDraft('');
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
    <section className="card chat-panel" aria-label="Assistant">
      <div className="assistant-heading">
        <span aria-hidden="true">✦</span>
        <h2>Hike assistant</h2>
      </div>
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
              : ready && voiceReady
                ? record
                : () => activate(true)
          }
        >
          {recording ? 'Stop and send' : 'Start'}
        </button>
        {recording && (
          <button type="button" onClick={() => stopListening()}>
            Pause voice chat
          </button>
        )}
        {ready && (
          <label className="speak-option">
            <input
              type="checkbox"
              checked={speak}
              onChange={(event) => setSpeak(event.target.checked)}
            />
            Read replies aloud
          </label>
        )}
      </div>
      {status && (
        <p className="status" role="status">
          {status}
        </p>
      )}
      <Conversation
        prompt={messages.length ? undefined : greeting}
        logRef={log}
        messages={messages}
      />
      {showRouteSuggestions && <RouteSuggestions chooseRoute={chooseRoute} />}
      <details className="text-alternative">
        <summary>Type instead</summary>
        {ready ? (
          <form className="composer" onSubmit={send}>
            <label>
              Message{' '}
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Type a message"
              />
            </label>
            <button type="submit" disabled={busy || !draft.trim()}>
              Send
            </button>
          </form>
        ) : (
          <button type="button" disabled={busy} onClick={() => activate(false)}>
            Start text chat
          </button>
        )}
      </details>
      <PassportOptions
        busy={busy && !recording}
        passportInput={passportInput}
        passportImage={passportImage}
        passportPreview={passportPreview}
        showSamplePassport={showSamplePassport}
        selectPassport={selectPassport}
        readPassport={readPassport}
      />
    </section>
  );
}
