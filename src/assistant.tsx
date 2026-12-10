interface HikeAssistantProps {
  send?(text: string): void;
  disabled?: boolean;
}

export function HikeAssistant({ send, disabled }: HikeAssistantProps) {
  return (
    <form
      className="composer"
      action={(fields) => {
        const text = String(fields.get('message') ?? '').trim();
        if (text) send?.(text);
      }}
    >
      <label>
        Message
        <input
          name="message"
          placeholder="Type a message"
          disabled={disabled}
          required
        />
      </label>
      <button type="submit" disabled={!send || disabled}>
        Send
      </button>
    </form>
  );
}
