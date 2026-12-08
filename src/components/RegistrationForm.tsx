import type { FormEvent } from 'react';
import type { UseFormRegister } from 'react-hook-form';
import type {
  FieldName,
  RegistrationFields,
  TrainingCertificate,
} from '../types';

interface RegistrationFormProps {
  route: string;
  register: UseFormRegister<RegistrationFields>;
  highlighted: Partial<Record<FieldName, boolean>>;
  onEdit(): void;
  review(event: FormEvent<HTMLFormElement>): void;
  reviewed: boolean;
  minor: boolean;
  summit: boolean;
  dateError: boolean;
  showCertificate: boolean;
  certificate: TrainingCertificate | null;
  certificateError: string;
  loadSampleCertificate(): void;
}

export function RegistrationForm({
  route,
  register,
  highlighted,
  onEdit,
  review,
  reviewed,
  minor,
  summit,
  dateError,
  showCertificate,
  certificate,
  certificateError,
  loadSampleCertificate,
}: RegistrationFormProps) {
  return (
    <form
      className="card registration"
      aria-label="Hike registration"
      aria-describedby="registration-help"
      onSubmit={review}
    >
      <h2 className="registration-title">Registration</h2>
      <p className="registration-help" id="registration-help">
        The assistant fills this in as you talk. You can edit any field.
      </p>
      <div className="grid">
        <label className="wide">
          Route
          <select
            {...register('route', { onChange: onEdit })}
            data-autofilled={highlighted.route || undefined}
            required
            aria-invalid={minor && summit}
            aria-describedby={minor && summit ? 'route-error' : undefined}
          >
            <option value="">Choose a route</option>
            <option value="valley">Scenic valley walk</option>
            <option value="summit">Summit ascent</option>
          </select>
        </label>
        <label className="wide">
          Hike date
          <input
            type="date"
            {...register('hikeDate', { onChange: onEdit })}
            data-autofilled={highlighted.hikeDate || undefined}
            required
            aria-invalid={Boolean(dateError)}
            aria-describedby={dateError ? 'date-error' : undefined}
          />
        </label>
      </div>
      {minor && summit && (
        <p className="error wide" id="route-error">
          You must be 18 on the hike date to book the summit ascent.
        </p>
      )}
      <div className="divider" />
      <h2 className="heading">Passport details</h2>
      <div className="grid">
        <label>
          Given name{' '}
          <input
            {...register('givenName', { onChange: onEdit })}
            data-autofilled={highlighted.givenName || undefined}
            autoComplete="given-name"
            required
          />
        </label>
        <label>
          Surname{' '}
          <input
            {...register('surname', { onChange: onEdit })}
            data-autofilled={highlighted.surname || undefined}
            autoComplete="family-name"
            required
          />
        </label>
        <label>
          Birth date{' '}
          <input
            type="date"
            {...register('birthDate', { onChange: onEdit })}
            data-autofilled={highlighted.birthDate || undefined}
            autoComplete="bday"
            required
          />
        </label>
      </div>
      <div className="divider" />
      <div className="grid">
        {dateError && (
          <p className="error wide" id="date-error">
            The hike date must be on or after the birth date.
          </p>
        )}
        {minor && route === 'valley' && (
          <section
            className="conditional grid wide"
            aria-labelledby="guardian-heading"
          >
            <h2 className="wide" id="guardian-heading">
              Parent or guardian approval
            </h2>
            <label>
              Name{' '}
              <input
                {...register('guardianName', { onChange: onEdit })}
                data-autofilled={highlighted.guardianName || undefined}
                required
              />
            </label>
            <label>
              Email{' '}
              <input
                type="email"
                {...register('guardianEmail', { onChange: onEdit })}
                data-autofilled={highlighted.guardianEmail || undefined}
                required
              />
            </label>
          </section>
        )}
        {showCertificate && (
          <section
            className="conditional wide"
            aria-labelledby="certificate-heading"
          >
            <div className="heading">
              <h2 id="certificate-heading">
                Proof of mountain skills training
              </h2>
              <button type="button" onClick={loadSampleCertificate}>
                Load sample certificate
              </button>
            </div>
            {certificate && (
              <small>
                {certificate.holder} · {certificate.course} ·{' '}
                {certificate.provider} · {certificate.completed}
              </small>
            )}
            {certificateError && (
              <p className="error" role="status">
                {certificateError}
              </p>
            )}
          </section>
        )}
        <label className="wide">
          Emergency phone{' '}
          <input
            type="tel"
            {...register('phone', { onChange: onEdit })}
            data-autofilled={highlighted.phone || undefined}
            required
          />
        </label>
      </div>
      <button
        className="review"
        disabled={Boolean(
          dateError ||
          (minor && summit) ||
          (showCertificate && (!certificate || certificateError)),
        )}
      >
        Review registration
      </button>
      {reviewed && (
        <p role="status">
          {minor
            ? 'Pending guardian approval (demo).'
            : 'Registration ready for review.'}
        </p>
      )}
    </form>
  );
}
