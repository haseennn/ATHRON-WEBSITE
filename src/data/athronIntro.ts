export interface IntroSegment {
  id: string;
  text: string;
  /** Extra pause after this segment (ms) to let the line land. */
  pauseAfterMs: number;
}

export const ATHRON_INTRO_SEGMENTS: IntroSegment[] = [
  { id: 'greeting', text: 'Greetings.', pauseAfterMs: 650 },
  { id: 'identity', text: 'I am ATHRON.', pauseAfterMs: 900 },
  {
    id: 'origin',
    text: 'An Artificial Intelligence System developed by ATHRON Intelligence System.',
    pauseAfterMs: 850,
  },
  {
    id: 'purpose',
    text: 'I am designed to bring intelligence, assistance and autonomous capabilities into everyday life.',
    pauseAfterMs: 950,
  },
  {
    id: 'ecosystem',
    text: 'What you are exploring is more than just a website. It is a glimpse into the ATHRON ecosystem.',
    pauseAfterMs: 900,
  },
  {
    id: 'products',
    text: 'ATHRON Web brings intelligent assistance directly to your mobile device, while ATHRON EVO extends that intelligence into the physical world through robotics.',
    pauseAfterMs: 950,
  },
  {
    id: 'vision',
    text: 'Our vision is to connect intelligence, technology and the real world into one unified ecosystem.',
    pauseAfterMs: 1100,
  },
  { id: 'signature', text: 'I am ATHRON.', pauseAfterMs: 700 },
  { id: 'closing', text: 'And this is only the beginning.', pauseAfterMs: 0 },
];

export const ATHRON_INTRO_FULL_TEXT = ATHRON_INTRO_SEGMENTS.map((s) => s.text).join(' ');
