import type { VoiceChat } from '../useVoiceChat';

export function VoiceControls({
  voice,
  disabled,
}: {
  voice: VoiceChat;
  disabled: boolean;
}) {
  return (
    <div className="voice-controls">
      <button
        type="button"
        className="voice-primary"
        disabled={
          !voice.recording && (disabled || voice.busy || !voice.supported)
        }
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
  );
}
