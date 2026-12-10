import type { BookingChat } from '../useBookingChat';
import { useVoiceChat } from '../useVoiceChat';

export function VoiceControls({ chat }: { chat: BookingChat }) {
  const { actions, assistant, send, setBusy, signal } = chat;
  if (!assistant.ready || !actions?.transcribe) return null;

  return (
    <VoiceRecorder
      disabled={assistant.disabled}
      setBusy={setBusy}
      signal={signal}
      prepare={actions.loadVoice}
      transcribe={actions.transcribe}
      send={send}
    />
  );
}

function VoiceRecorder({
  disabled,
  ...options
}: Parameters<typeof useVoiceChat>[0] & { disabled: boolean }) {
  const voice = useVoiceChat(options);

  return (
    <section className="card" aria-label="Voice input">
      <div className="voice-controls">
        <button
          type="button"
          className="primary-action"
          disabled={!voice.recording && (disabled || !voice.supported)}
          onClick={voice.recording ? voice.sendRecording : voice.listen}
        >
          {voice.recording ? 'Stop and send' : 'Listen'}
        </button>
        {voice.recording && (
          <button type="button" onClick={() => voice.pause()}>
            Pause voice chat
          </button>
        )}
        <label className="speak-option">
          <input
            type="checkbox"
            checked={voice.speak}
            onChange={(event) => voice.setSpeak(event.target.checked)}
          />
          Read replies aloud
        </label>
      </div>
      {voice.status && (
        <p className="status" role="status">
          {voice.status}
        </p>
      )}
    </section>
  );
}
