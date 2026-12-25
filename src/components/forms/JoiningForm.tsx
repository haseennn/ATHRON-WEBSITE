import { useMemo, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Mail, Send } from 'lucide-react';
import { AREAS_OF_INTEREST, PREFERRED_TEAMS } from '../../data/join';
import { MultiSelect } from './MultiSelect';
import { buildFallbackMailto, submitToFormService } from '../../lib/formDelivery';

interface JoinFields {
  fullName: string;
  email: string;
  phone: string;
  education: string;
  organisation: string;
  skills: string;
  interests: string[];
  teams: string[];
  motivation: string;
  links: string;
}

const EMPTY: JoinFields = {
  fullName: '',
  email: '',
  phone: '',
  education: '',
  organisation: '',
  skills: '',
  interests: [],
  teams: [],
  motivation: '',
  links: '',
};

type FieldErrors = Partial<Record<keyof JoinFields, string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function JoiningForm() {
  const [fields, setFields] = useState<JoinFields>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const inFlight = useRef(false);

  const set = <K extends keyof JoinFields>(key: K, value: JoinFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (status !== 'idle' && status !== 'submitting') setStatus('idle');
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (fields.fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!EMAIL_RE.test(fields.email.trim())) next.email = 'Please enter a valid email address.';
    if (fields.phone.trim() && !/^[+\d\s()\-]{7,20}$/.test(fields.phone.trim())) {
      next.phone = 'Please enter a valid phone number, or leave this blank.';
    }
    if (!fields.education.trim()) next.education = 'Please enter your education or occupation.';
    if (!fields.skills.trim()) next.skills = 'Please share your skills.';
    if (fields.interests.length === 0) next.interests = 'Choose at least one area of interest.';
    if (fields.motivation.trim().length < 20) {
      next.motivation = 'Please write at least 20 characters about why you want to join.';
    }
    return next;
  };

  const fallbackHref = useMemo(
    () =>
      buildFallbackMailto('ATHRON — Joining Application', {
        'Full name': fields.fullName,
        'Email address': fields.email,
        'Phone number': fields.phone,
        'Education / occupation': fields.education,
        'College / organisation': fields.organisation,
        Skills: fields.skills,
        'Areas of interest': fields.interests.join(', '),
        'Preferred team': fields.teams.join(', '),
        'Why join ATHRON': fields.motivation,
        'Portfolio / GitHub / LinkedIn': fields.links,
      }),
    [fields],
  );

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = document.getElementById(`join-${Object.keys(nextErrors)[0]}`);
      first?.focus();
      return;
    }

    inFlight.current = true;
    setStatus('submitting');
    setFeedback('');

    const payload: Record<string, string> = {
      'Full name': fields.fullName.trim(),
      'Email address': fields.email.trim(),
      'Phone number': fields.phone.trim() || 'Not provided',
      'Education / occupation': fields.education.trim(),
      'College / organisation': fields.organisation.trim() || 'Not provided',
      Skills: fields.skills.trim(),
      'Areas of interest': fields.interests.join(', '),
      'Preferred team': fields.teams.join(', ') || 'No preference',
      'Why do you want to join ATHRON?': fields.motivation.trim(),
      'Portfolio / GitHub / LinkedIn': fields.links.trim() || 'Not provided',
      'Form type': 'ATHRON Joining Application',
    };

    const result = await submitToFormService(payload, 'ATHRON — Joining Application');
    inFlight.current = false;
    setStatus(result.ok ? 'success' : 'error');
    setFeedback(result.message);
    if (result.ok) setFields(EMPTY);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="panel p-6 sm:p-9" aria-label="Joining application form">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 pb-6">
        <div>
          <p className="micro text-gold">APPLICATION / AIS-JOIN</p>
          <h3 className="mt-2 font-display text-2xl text-chalk">Tell us about you</h3>
        </div>
        <span className="micro">* REQUIRED</span>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="join-fullName" className="field-label">
            Full name <span className="text-gold" aria-hidden="true">*</span>
          </label>
          <input
            id="join-fullName"
            className="field-input"
            autoComplete="name"
            required
            value={fields.fullName}
            onChange={(e) => set('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'join-fullName-error' : undefined}
            placeholder="Your full name"
          />
          <p id="join-fullName-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.fullName ? 'alert' : undefined}>{errors.fullName}</p>
        </div>

        <div>
          <label htmlFor="join-email" className="field-label">
            Email address <span className="text-gold" aria-hidden="true">*</span>
          </label>
          <input
            id="join-email"
            type="email"
            className="field-input"
            autoComplete="email"
            required
            value={fields.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'join-email-error' : undefined}
            placeholder="you@example.com"
          />
          <p id="join-email-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.email ? 'alert' : undefined}>{errors.email}</p>
        </div>

        <div>
          <label htmlFor="join-phone" className="field-label">Phone number <span className="text-muted">(optional)</span></label>
          <input
            id="join-phone"
            type="tel"
            className="field-input"
            autoComplete="tel"
            value={fields.phone}
            onChange={(e) => set('phone', e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'join-phone-error' : undefined}
            placeholder="+91 ..."
          />
          <p id="join-phone-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.phone ? 'alert' : undefined}>{errors.phone}</p>
        </div>

        <div>
          <label htmlFor="join-education" className="field-label">
            Education / occupation <span className="text-gold" aria-hidden="true">*</span>
          </label>
          <input
            id="join-education"
            className="field-input"
            required
            value={fields.education}
            onChange={(e) => set('education', e.target.value)}
            aria-invalid={Boolean(errors.education)}
            aria-describedby={errors.education ? 'join-education-error' : undefined}
            placeholder="e.g. B.Tech Computer Science, Student"
          />
          <p id="join-education-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.education ? 'alert' : undefined}>{errors.education}</p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="join-organisation" className="field-label">College / organisation <span className="text-muted">(optional)</span></label>
          <input
            id="join-organisation"
            className="field-input"
            autoComplete="organization"
            value={fields.organisation}
            onChange={(e) => set('organisation', e.target.value)}
            placeholder="Institution or organisation name"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="join-skills" className="field-label">
            Skills <span className="text-gold" aria-hidden="true">*</span>
          </label>
          <textarea
            id="join-skills"
            rows={3}
            className="field-input resize-y"
            required
            value={fields.skills}
            onChange={(e) => set('skills', e.target.value)}
            aria-invalid={Boolean(errors.skills)}
            aria-describedby={errors.skills ? 'join-skills-error' : undefined}
            placeholder="e.g. Python, CAD, UI design, embedded systems, writing"
          />
          <p id="join-skills-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.skills ? 'alert' : undefined}>{errors.skills}</p>
        </div>
      </div>

      <div className="mt-6 space-y-7">
        <MultiSelect
          id="join-interests"
          label="Areas of interest (select one or more)"
          options={AREAS_OF_INTEREST}
          value={fields.interests}
          onChange={(v) => set('interests', v)}
          required
          hint="Choose every area that excites you."
          error={errors.interests}
        />
        <MultiSelect
          id="join-teams"
          label="Preferred team (select one or more)"
          options={PREFERRED_TEAMS}
          value={fields.teams}
          onChange={(v) => set('teams', v)}
          hint="Optional — tell us where you would like to contribute."
        />
      </div>

      <div className="mt-4 grid gap-6">
        <div>
          <label htmlFor="join-motivation" className="field-label">
            Why do you want to join ATHRON? <span className="text-gold" aria-hidden="true">*</span>
          </label>
          <textarea
            id="join-motivation"
            rows={5}
            className="field-input resize-y"
            required
            value={fields.motivation}
            onChange={(e) => set('motivation', e.target.value)}
            aria-invalid={Boolean(errors.motivation)}
            aria-describedby={errors.motivation ? 'join-motivation-error' : undefined}
            placeholder="Share what draws you to ATHRON and what you hope to build."
          />
          <p id="join-motivation-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.motivation ? 'alert' : undefined}>{errors.motivation}</p>
        </div>
        <div>
          <label htmlFor="join-links" className="field-label">Portfolio / GitHub / LinkedIn <span className="text-muted">(optional)</span></label>
          <input
            id="join-links"
            type="url"
            className="field-input"
            value={fields.links}
            onChange={(e) => set('links', e.target.value)}
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-t border-gold/15 pt-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-relaxed text-muted">
          Your details are used only to review joining requests. Submissions are processed by a third-party form service;
          you can also send your application directly by email.
        </p>
        <button type="submit" disabled={status === 'submitting'} className="btn btn--primary shrink-0 disabled:cursor-not-allowed disabled:opacity-60">
          {status === 'submitting' ? 'Sending application…' : 'Submit application'}
          <Send size={15} aria-hidden="true" />
        </button>
      </div>

      {status === 'success' && (
        <div className="mt-6 flex items-start gap-3 border border-gold/40 bg-gold/[0.08] p-4 text-sm text-chalk" role="status" aria-live="polite">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-gold-light" aria-hidden="true" />
          <div>
            <p className="font-medium">{feedback}</p>
            <p className="mt-1 text-xs text-silver">Thank you for your interest in ATHRON. Please watch your inbox for a response.</p>
          </div>
        </div>
      )}
      {status === 'error' && (
        <div className="mt-6 border border-red/40 bg-red/[0.07] p-4 text-sm text-chalk" role="alert" aria-live="assertive">
          <p className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#f48690]" aria-hidden="true" />
            <span>{feedback} You can send the same details directly by email instead.</span>
          </p>
          <a href={fallbackHref} className="btn btn--ghost mt-4 !min-h-[40px] !text-xs">
            <Mail size={14} aria-hidden="true" /> Open prefilled email
          </a>
        </div>
      )}
      {status === 'idle' && (
        <div className="mt-5 text-right">
          <a href={fallbackHref} className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-muted uppercase hover:text-gold-light">
            <Mail size={12} aria-hidden="true" /> Prefer email? Open a prefilled message
          </a>
        </div>
      )}
    </form>
  );
}
