export interface IntroSegment {
  id: string;
  text: string;
  /** Extra pause after this segment (ms) to let the line land. */
  pauseAfterMs: number;
}

export const ATHRON_INTRO_SEGMENTS: IntroSegment[] = [
  { id: 'greeting', text: 'Good morning, sir.', pauseAfterMs: 900 },
  { id: 'status', text: 'ATHRON is online.', pauseAfterMs: 1100 },
  {
    id: 'identity',
    text: 'I am ATHRON, your personal intelligent assistant, developed by ATHRON Intelligence System.',
    pauseAfterMs: 950,
  },
  {
    id: 'purpose',
    text: 'I am designed to help you explore information, understand complex ideas, and interact with technology through a more intelligent and intuitive experience.',
    pauseAfterMs: 1000,
  },
  {
    id: 'companion',
    text: 'Consider me your companion in discovery.',
    pauseAfterMs: 1200,
  },
  { id: 'welcome', text: 'Welcome to ATHRON.', pauseAfterMs: 0 },
];

export const ATHRON_INTRO_FULL_TEXT = ATHRON_INTRO_SEGMENTS.map((s) => s.text).join(' ');
