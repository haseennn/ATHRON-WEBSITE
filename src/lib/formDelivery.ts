import { SITE, mailtoHref } from '../data/site';

export interface DeliveryResult {
  ok: boolean;
  message: string;
}

/** Static-site compatible submission via FormSubmit AJAX endpoint. */
export async function submitToFormService(fields: Record<string, string>, subject: string): Promise<DeliveryResult> {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => data.append(key, value));
  data.append('_subject', subject);
  data.append('_template', 'table');
  data.append('_captcha', 'false');

  try {
    const response = await fetch(SITE.formEndpoint, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
    });
    const result = (await response.json().catch(() => null)) as { success?: boolean; message?: string } | null;
    if (response.ok && (result?.success || result?.message === 'success')) {
      return { ok: true, message: 'Your submission was accepted by the form service.' };
    }
    return {
      ok: false,
      message: result?.message || `The form service could not accept the submission (status ${response.status}).`,
    };
  } catch {
    return {
      ok: false,
      message: 'The form service is currently unreachable from this browser.',
    };
  }
}

export function buildFallbackMailto(subject: string, fields: Record<string, string>): string {
  const body = Object.entries(fields)
    .map(([label, value]) => `${label}: ${value || '—'}`)
    .join('\n\n');
  return mailtoHref(subject, body);
}
