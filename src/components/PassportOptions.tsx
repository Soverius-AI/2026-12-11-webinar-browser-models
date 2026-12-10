import type { PassportFields } from '../types';
import type { BookingChat } from '../useBookingChat';
import { usePassport } from '../usePassport';

export function PassportOptions({
  chat,
  apply,
}: {
  chat: BookingChat;
  apply(fields: PassportFields): void;
}) {
  const { actions, assistant, send, setBusy, signal } = chat;
  if (!assistant.ready || !actions?.readPassport) return null;

  return (
    <PassportPicker
      disabled={assistant.disabled}
      setBusy={setBusy}
      signal={signal}
      apply={apply}
      read={actions.readPassport}
      notify={(message) =>
        send(message, { visible: false, notification: true })
      }
    />
  );
}

function PassportPicker(options: Parameters<typeof usePassport>[0]) {
  const { input, file, preview, status, save, selectFile } =
    usePassport(options);
  const { disabled } = options;

  return (
    <section className="card" aria-label="Passport photo">
      <button type="button" disabled={disabled} onClick={() => void save(null)}>
        Load sample passport
      </button>
      <details className="passport-upload">
        <summary>Upload a passport photo instead</summary>
        <label>
          Upload passport photo
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={disabled}
            onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
          />
        </label>
        {file && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => void save(file)}
          >
            Read passport
          </button>
        )}
      </details>
      {status && (
        <p className="status" role="status">
          {status}
        </p>
      )}
      {preview && (
        <figure className="passport-preview">
          <img src={preview.url} alt={preview.label} />
          <figcaption>{preview.label}</figcaption>
        </figure>
      )}
    </section>
  );
}
