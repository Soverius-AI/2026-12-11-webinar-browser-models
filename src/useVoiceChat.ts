import { useEffect, useRef, useState } from 'react';

interface VoiceChatOptions {
  enabled: boolean;
  signal: AbortSignal;
  prepare(signal: AbortSignal): Promise<void>;
  transcribe(clip: Blob, signal: AbortSignal): Promise<string>;
  send(text: string): Promise<string>;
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

export function useVoiceChat({
  enabled,
  signal,
  prepare,
  transcribe,
  send,
}: VoiceChatOptions) {
  const capture = useRef<{ recorder: MediaRecorder; release(): void } | null>(
    null,
  );
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [speak, setSpeak] = useState(true);
  const ready = useRef(false);
  const supported =
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof window.MediaRecorder === 'function';

  useEffect(() => {
    if (!enabled) return;
    window.speechSynthesis?.getVoices();
    return () => {
      const current = capture.current;
      current?.release();
      if (current?.recorder.state === 'recording') current.recorder.stop();
      window.speechSynthesis?.cancel();
    };
  }, [enabled]);

  async function play(answer: string) {
    if (!speak || !window.speechSynthesis) return;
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
    if (!signal.aborted)
      setStatus(error ? `Chrome could not play the reply (${error}).` : '');
  }

  async function listen() {
    if (!supported || signal.aborted) return;
    setBusy(true);
    try {
      if (!ready.current) {
        setStatus('Preparing voice chat on this device…');
        await prepare(signal);
        signal.throwIfAborted();
        ready.current = true;
      }
      await record();
    } catch (error) {
      setBusy(false);
      if (!signal.aborted) {
        setStatus(
          `Voice unavailable. ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }

  async function resume() {
    if (ready.current && !signal.aborted) await record();
  }

  async function record() {
    setBusy(true);
    setStatus('Waiting for microphone access…');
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
        try {
          const clip = new Blob(chunks, {
            type: recorder.mimeType || chunks[0]?.type,
          });
          if (!clip.size) throw new Error('No audio was captured.');
          const text = await transcribe(clip, signal);
          setStatus('');
          const answer = await send(text);
          await play(answer);
          if (!signal.aborted) void record();
        } catch (error) {
          if (!signal.aborted)
            setStatus(
              `Voice turn failed. ${error instanceof Error ? error.message : String(error)}`,
            );
          setBusy(false);
        }
      };
      recorder.start();
      setRecording(true);
      setStatus('Listening…');
      const sendRecording = () => {
        if (recorder.state === 'recording') recorder.stop();
      };
      timer = setTimeout(
        () => pause('Listening paused. Select Listen to continue.'),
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
        setStatus(
          `Voice unavailable. ${error instanceof Error ? error.message : String(error)}`,
        );
    }
  }

  function pause(message = 'Voice chat paused.') {
    const current = capture.current;
    if (!current) return;
    current.release();
    if (current.recorder.state === 'recording') current.recorder.stop();
    setRecording(false);
    setBusy(false);
    setStatus(message);
  }

  function sendRecording() {
    const recorder = capture.current?.recorder;
    if (recorder?.state === 'recording') recorder.stop();
  }

  return {
    busy,
    recording,
    status,
    speak,
    setSpeak,
    supported,
    listen,
    resume,
    pause,
    play,
    sendRecording,
  };
}

export type VoiceChat = ReturnType<typeof useVoiceChat>;
