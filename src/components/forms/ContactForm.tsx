import { useMemo, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Mail, Send } from 'lucide-react';
import { ENQUIRY_TYPES } from '../../data/contact';
import { buildFallbackMailto, submitToFormService } from '../../lib/formDelivery';

interface ContactFields {
  name: string;
  email: string;
  enquiryType: string;
  message: string;
}

const EMPTY: ContactFields = { name: '', email: '', enquiryType: ENQUIRY_TYPES[0], message: '' };
type Errors = Partial<Record<keyof ContactFields, string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactForm({ initialType }: { initialType?: string }) {
  const [fields, setFields] = useState<ContactFields>(() => ({
    ...EMPTY,
    enquiryType: ENQUIRY_TYPES.includes(initialType as (typeof ENQUIRY_TYPES)[number]) ? initialType! : EMPTY.enquiryType,
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const inFlight = useRef(false);

  const set = <K extends keyof ContactFields>(key: K, value: ContactFields[K]) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (status !== 'idle' && status !== 'submitting') setStatus('idle');
  };

  const fallbackHref = useMemo(
    () =>
      buildFallbackMailto(`ATHRON — ${fields.enquiryType}`, {
        Name: fields.name,
        Email: fields.email,
        'Enquiry type': fields.enquiryType,
        Message: fields.message,
      }),
    [fields],
  );

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return;
    const next: Errors = {};
    if (fields.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(fields.email.trim())) next.email = 'Please enter a valid email address.';
    if (fields.message.trim().length < 10) next.message = 'Please write at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length > 0) {
      document.getElementById(`contact-${Object.keys(next)[0]}`)?.focus();
      return;
    }

    inFlight.current = true;
    setStatus('submitting');
    setFeedback('');
    const result = await submitToFormService(
      {
        Name: fields.name.trim(),
        Email: fields.email.trim(),
        'Subject / enquiry type': fields.enquiryType,
        Message: fields.message.trim(),
        'Form type': 'ATHRON Contact Enquiry',
      },
      `ATHRON — ${fields.enquiryType} (${fields.name.trim()})`,
    );
    inFlight.current = false;
    setStatus(result.ok ? 'success' : 'error');
    setFeedback(result.message);
    if (result.ok) setFields(EMPTY);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="panel p-6 sm:p-9" aria-label="Contact form">
      <p className="micro text-gold">DIRECT MESSAGE / AIS-CONTACT</p>
      <h3 className="mt-2 font-display text-2xl text-chalk">Send an enquiry</h3>

      <div className="mt-7 grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">Name <span className="text-gold" aria-hidden="true">*</span></label>
          <input
            id="contact-name"
            className="field-input"
            autoComplete="name"
            required
            value={fields.name}
            onChange={(e) => set('name', e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            placeholder="Your name"
          />
          <p id="contact-name-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.name ? 'alert' : undefined}>{errors.name}</p>
        </div>
        <div>
          <label htmlFor="contact-email" className="field-label">Email <span className="text-gold" aria-hidden="true">*</span></label>
          <input
            id="contact-email"
            type="email"
            className="field-input"
            autoComplete="email"
            required
            value={fields.email}
            onChange={(e) => set('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            placeholder="you@example.com"
          />
          <p id="contact-email-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.email ? 'alert' : undefined}>{errors.email}</p>
        </div>
      </div>

      <div className="mt-2">
        <label htmlFor="contact-enquiryType" className="field-label">Subject / enquiry type</label>
        <select
          id="contact-enquiryType"
          className="field-input"
          value={fields.enquiryType}
          onChange={(e) => set('enquiryType', e.target.value)}
        >
          {ENQUIRY_TYPES.map((type) => <option key={type} value={type} className="bg-nearblack">{type}</option>)}
        </select>
      </div>

      <div className="mt-5">
        <label htmlFor="contact-message" className="field-label">Message <span className="text-gold" aria-hidden="true">*</span></label>
        <textarea
          id="contact-message"
          rows={6}
          className="field-input resize-y"
          required
          value={fields.message}
          onChange={(e) => set('message', e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          placeholder="Tell us how you would like to connect with ATHRON."
        />
        <p id="contact-message-error" className="mt-1.5 min-h-[1rem] text-xs text-red" role={errors.message ? 'alert' : undefined}>{errors.message}</p>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-gold/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          Messages are delivered to athron.ais@gmail.com through a third-party form service, with a direct email fallback.
        </p>
        <button type="submit" disabled={status === 'submitting'} className="btn btn--primary shrink-0 disabled:cursor-not-allowed disabled:opacity-60">
          {status === 'submitting' ? 'Sending…' : 'Send message'} <Send size={15} aria-hidden="true" />
        </button>
      </div>

      {status === 'success' && (
        <div className="mt-6 flex items-start gap-3 border border-gold/40 bg-gold/[0.08] p-4 text-sm text-chalk" role="status" aria-live="polite">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-gold-light" aria-hidden="true" />
          <p>{feedback} Thank you for reaching out to ATHRON.</p>
        </div>
      )}
      {status === 'error' && (
        <div className="mt-6 border border-red/40 bg-red/[0.07] p-4 text-sm text-chalk" role="alert" aria-live="assertive">
          <p className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#f48690]" aria-hidden="true" />
            <span>{feedback} You can send the same message directly by email instead.</span>
          </p>
          <a href={fallbackHref} className="btn btn--ghost mt-4 !min-h-[40px] !text-xs">
            <Mail size={14} aria-hidden="true" /> Open prefilled email
          </a>
        </div>
      )}
      {status === 'idle' && (
        <div className="mt-5 text-right">
          <a href={fallbackHref} className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-muted uppercase hover:text-gold-light">
            <Mail size={12} aria-hidden="true" /> Or open a prefilled email
          </a>
        </div>
      )}
    </form>
  );
}
