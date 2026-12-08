import type {
  FieldName,
  FormState,
  RegistrationFields,
  TrainingCertificate,
} from './types';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { HikeAssistant } from './assistant';
import { RegistrationForm } from './components/RegistrationForm';

const samplePassport = {
  givenName: 'Alex',
  surname: 'Berger',
  birthDate: '2009-06-15',
};
const sampleCertificate = {
  holder: 'Alex Berger',
  course: 'Mountain Skills Fundamentals',
  provider: 'Summit Skills School',
  completed: '2027-05-22',
};

function ageOnDate(birthDate: string, hikeDate: string) {
  if (!birthDate || !hikeDate || birthDate > hikeDate) return null;
  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number);
  const [hikeYear, hikeMonth, hikeDay] = hikeDate.split('-').map(Number);
  const beforeBirthday =
    hikeMonth < birthMonth || (hikeMonth === birthMonth && hikeDay < birthDay);
  return hikeYear - birthYear - Number(beforeBirthday);
}

function hikeStatus(
  form: RegistrationFields,
  certificate: TrainingCertificate | null,
) {
  const age = ageOnDate(form.birthDate, form.hikeDate);
  const minor = age !== null && age < 18;
  const summit = form.route === 'summit';
  const dateError = Boolean(form.birthDate && form.hikeDate && age === null);
  const showCertificate = age !== null && !minor && summit;
  const name = [form.givenName, form.surname]
    .map((part) => part.trim())
    .join(' ');
  let certificateError = '';
  if (showCertificate && certificate) {
    if (certificate.holder.toLowerCase() !== name.toLowerCase()) {
      certificateError =
        'The certificate name differs from the name on the form.';
    } else if (certificate.completed >= form.hikeDate) {
      certificateError = 'The course must be completed before the hike date.';
    }
  }

  const requiredFields: FieldName[] = [
    'givenName',
    'surname',
    'birthDate',
    'hikeDate',
    'route',
    'phone',
  ];
  const missing: string[] = requiredFields.filter((key) => !form[key].trim());
  if (minor && form.route === 'valley') {
    missing.push(
      ...(['guardianName', 'guardianEmail'] as const).filter(
        (key) => !form[key].trim(),
      ),
    );
  }
  if (showCertificate && !certificate) missing.push('training certificate');
  const errors = [
    dateError && 'The hike date must be on or after the birth date.',
    minor &&
      summit &&
      'You must be 18 on the hike date to book the summit ascent.',
    certificateError,
  ].filter((error): error is string => Boolean(error));
  return {
    minor,
    summit,
    dateError,
    showCertificate,
    certificateError,
    missing,
    errors,
  };
}

export function App() {
  const { getValues, handleSubmit, register, setValues, watch } =
    useForm<RegistrationFields>({
      defaultValues: {
        givenName: '',
        surname: '',
        birthDate: '',
        hikeDate: '',
        route: '',
        phone: '',
        guardianName: '',
        guardianEmail: '',
      },
    });
  const form = watch();
  const [certificate, setCertificate] = useState<TrainingCertificate | null>(
    null,
  );
  const [reviewed, setReviewed] = useState(false);
  const [highlighted, setHighlighted] = useState<
    Partial<Record<FieldName, boolean>>
  >({});
  const highlightTimers = useRef(
    new Map<FieldName, ReturnType<typeof setTimeout>>(),
  );
  const currentCertificate = useRef<TrainingCertificate | null>(null);
  const { minor, summit, dateError, showCertificate, certificateError } =
    hikeStatus(form, certificate);

  function readState(formValues = getValues()): FormState {
    const { missing, errors } = hikeStatus(
      formValues,
      currentCertificate.current,
    );
    const { birthDate, hikeDate, route } = formValues;
    return {
      hikeDate,
      route,
      ageOnHikeDate: ageOnDate(birthDate, hikeDate),
      missing,
      errors,
    };
  }

  function applyFormUpdate(values: Partial<RegistrationFields>) {
    const next = { ...getValues(), ...values };
    if (
      ('guardianName' in values || 'guardianEmail' in values) &&
      !(
        next.route === 'valley' &&
        hikeStatus(next, currentCertificate.current).minor
      )
    ) {
      return {
        error: 'Guardian fields only apply to minors on the Valley route.',
      };
    }
    update(values, { highlight: true });
    return readState(next);
  }

  useEffect(() => {
    const timers = highlightTimers.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  function update(
    values: Partial<RegistrationFields>,
    { highlight = false } = {},
  ) {
    const previous = getValues();
    const changed = (Object.keys(values) as FieldName[]).filter(
      (key) => values[key] && values[key] !== previous[key],
    );
    setValues({ ...previous, ...values });
    setReviewed(false);
    if (!highlight || !changed.length) return;
    setHighlighted((current) => ({
      ...current,
      ...Object.fromEntries(changed.map((key) => [key, true])),
    }));
    for (const key of changed) {
      clearTimeout(highlightTimers.current.get(key));
      highlightTimers.current.set(
        key,
        setTimeout(() => {
          highlightTimers.current.delete(key);
          setHighlighted((current) => ({ ...current, [key]: false }));
        }, 650),
      );
    }
  }

  function loadSampleCertificate() {
    currentCertificate.current = sampleCertificate;
    setCertificate(sampleCertificate);
    setReviewed(false);
  }

  const review = handleSubmit((values) => {
    const current = currentCertificate.current;
    const { dateError, minor, summit, showCertificate, certificateError } =
      hikeStatus(values, current);
    if (
      dateError ||
      (minor && summit) ||
      (showCertificate && (!current || certificateError))
    )
      return;
    setReviewed(true);
  });

  return (
    <main>
      <header className="hero">
        <h1>Guided hikes in the Alps</h1>
      </header>
      <div className="layout">
        <HikeAssistant
          readState={readState}
          applyFormUpdate={applyFormUpdate}
          showRouteSuggestions={!form.route}
          chooseRoute={(route) => update({ route })}
          loadSamplePassport={() => update(samplePassport, { highlight: true })}
        />
        <RegistrationForm
          route={form.route}
          register={register}
          highlighted={highlighted}
          onEdit={() => setReviewed(false)}
          review={review}
          reviewed={reviewed}
          minor={minor}
          summit={summit}
          dateError={dateError}
          showCertificate={showCertificate}
          certificate={certificate}
          certificateError={certificateError}
          loadSampleCertificate={loadSampleCertificate}
        />
      </div>
    </main>
  );
}
