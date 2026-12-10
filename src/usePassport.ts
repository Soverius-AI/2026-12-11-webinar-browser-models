import { useEffect, useRef, useState } from 'react';
import samplePassportUrl from './assets/sample-passport.png';
import { passportFieldsSchema } from './hikeModel';
import type { PassportFields, PassportPreview } from './types';

interface PassportOptions {
  disabled: boolean;
  setBusy(busy: boolean): void;
  apply(fields: PassportFields): void;
  read(file: File, signal: AbortSignal): Promise<unknown>;
  signal: AbortSignal;
  notify(message: string): Promise<unknown>;
}

const sampleFields: PassportFields = {
  givenName: 'Alex',
  surname: 'Berger',
  birthDate: '2009-06-15',
};

export function usePassport({
  disabled,
  setBusy,
  apply,
  read,
  signal,
  notify,
}: PassportOptions) {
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

    setBusy(true);
    setStatus(source ? 'Reading your passport image…' : '');
    let saved = false;
    try {
      if (source) {
        const result = await read(source, signal);
        signal.throwIfAborted();
        const fields = passportFieldsSchema.safeParse(result);
        if (!fields.success) {
          throw new Error(
            'The passport name or birth date was unreadable. Try a clearer photo.',
          );
        }
        apply(fields.data);
      } else {
        setPreview({ url: samplePassportUrl, label: 'Sample passport' });
        apply(sampleFields);
      }
      saved = true;
      clearFile();
      setStatus('');
      await notify('The passport details were saved in the form.');
    } catch (error) {
      if (signal.aborted) return;
      const detail = error instanceof Error ? error.message : String(error);
      if (saved) {
        setStatus(`Passport saved. Could not update the assistant. ${detail}`);
      } else {
        setStatus(`Could not read the passport. ${detail}`);
      }
    } finally {
      setBusy(false);
    }
  }

  function selectFile(selected: File | null) {
    setFile(selected);
    setPreview(
      selected && {
        url: URL.createObjectURL(selected),
        label: 'Uploaded passport photo',
      },
    );
    setStatus('');
  }

  return { input, file, preview, status, save, selectFile };
}
