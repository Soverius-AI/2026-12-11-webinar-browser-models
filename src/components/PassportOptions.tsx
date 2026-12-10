import { useEffect, useRef, useState } from 'react';
import samplePassportUrl from '../assets/sample-passport.png';
import type { PassportFields, PassportPreview } from '../types';

interface PassportOptionsProps {
  disabled: boolean;
  pauseVoice(): void;
  setBusy(busy: boolean): void;
  loadSample(fields: PassportFields): void;
  read(file: File): Promise<PassportFields>;
  onSaved(): Promise<void>;
  addReply(text: string): void;
}

const sampleFields: PassportFields = {
  givenName: 'Alex',
  surname: 'Berger',
  birthDate: '2009-06-15',
};

export function PassportOptions({
  disabled,
  pauseVoice,
  setBusy,
  loadSample,
  read,
  onSaved,
  addReply,
}: PassportOptionsProps) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PassportPreview | null>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!preview?.url.startsWith('blob:')) return;
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  function clearFile() {
    setFile(null);
    if (input.current) input.current.value = '';
  }

  async function save(source: File | null) {
    if (disabled) return;
    if (
      source &&
      (!['image/jpeg', 'image/png', 'image/webp'].includes(source.type) ||
        source.size > 10 * 1024 * 1024)
    ) {
      setStatus('Choose a JPEG, PNG, or WebP image under 10 MB.');
      return;
    }

    pauseVoice();
    setBusy(true);
    setStatus(source ? 'Reading your passport image…' : '');
    let saved: PassportFields | undefined;
    try {
      if (source) {
        saved = await read(source);
      } else {
        setPreview({ url: samplePassportUrl, label: 'Sample passport' });
        loadSample(sampleFields);
        saved = sampleFields;
      }
      clearFile();
      setStatus('');
      await onSaved();
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      if (saved) {
        addReply(
          `I saved ${saved.givenName} ${saved.surname} and the birth date ${saved.birthDate} from the passport.`,
        );
        setStatus(`Could not update the assistant. ${detail}`);
      } else {
        setStatus(`Could not read the passport. ${detail}`);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="passport-options">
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
            onChange={(event) => {
              const selected = event.target.files?.[0] ?? null;
              if (selected) pauseVoice();
              setFile(selected);
              setPreview(
                selected && {
                  url: URL.createObjectURL(selected),
                  label: 'Uploaded passport photo',
                },
              );
              setStatus('');
            }}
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
    </div>
  );
}
