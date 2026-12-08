import type { ChangeEvent, Ref } from 'react';
import type { PassportPreview } from '../types';

interface PassportOptionsProps {
  busy: boolean;
  passportInput: Ref<HTMLInputElement>;
  passportImage: File | null;
  passportPreview: PassportPreview | null;
  showSamplePassport(): void;
  selectPassport(event: ChangeEvent<HTMLInputElement>): void;
  readPassport(): void;
}

export function PassportOptions({
  busy,
  passportInput,
  passportImage,
  passportPreview,
  showSamplePassport,
  selectPassport,
  readPassport,
}: PassportOptionsProps) {
  return (
    <div className="passport-options">
      <button type="button" disabled={busy} onClick={showSamplePassport}>
        Load sample passport
      </button>
      <details className="passport-upload">
        <summary>Upload a passport photo instead</summary>
        <label>
          Upload passport photo
          <input
            ref={passportInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={selectPassport}
          />
        </label>
        {passportImage && (
          <button type="button" disabled={busy} onClick={readPassport}>
            Read passport
          </button>
        )}
      </details>
      {passportPreview && (
        <figure className="passport-preview">
          <img src={passportPreview.url} alt={passportPreview.label} />
          <figcaption>{passportPreview.label}</figcaption>
        </figure>
      )}
    </div>
  );
}
