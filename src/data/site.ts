export const SITE = {
  name: 'ATHRON',
  fullName: 'ATHRON INTELLIGENCE SYSTEM',
  abbreviation: 'AIS',
  tagline: 'ONE INTELLIGENCE. MULTIPLE FORMS.',
  description:
    'ATHRON is an artificial intelligence system designed to connect people, applications and the physical world — one intelligence expressed through digital and robotic forms.',
  url: 'https://haseennn.github.io/ATHRON-WEBSITE/',
  email: 'athron.ais@gmail.com',
  instagram: 'https://www.instagram.com/athron.ais/',
  instagramHandle: '@athron.ais',
  legalNote:
    'ATHRON Intelligence System is an independent technology initiative. It is not a registered company.',
  formEndpoint: 'https://formsubmit.co/ajax/athron.ais@gmail.com',
} as const;

export function mailtoHref(subject: string, body: string): string {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
