export interface Product {
  id: string;
  name: string;
  kicker: string;
  headline: string;
  summary: string;
  path: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'intelligence',
    name: 'ATHRON Intelligence',
    kicker: 'THE CENTRE',
    headline: 'One mind behind every form.',
    summary:
      'A central intelligence designed to understand context, hold memory, plan action and connect across digital and physical experiences.',
    path: '/intelligence',
  },
  {
    id: 'web',
    name: 'ATHRON Web',
    kicker: 'DIGITAL PRESENCE',
    headline: 'Intelligence in your pocket.',
    summary:
      'A mobile application experience where people speak, ask, plan and collaborate with ATHRON through a calm conversational interface.',
    path: '/web',
  },
  {
    id: 'evo',
    name: 'ATHRON EVO',
    kicker: 'PHYSICAL PRESENCE',
    headline: 'Intelligence with a presence.',
    summary:
      'A physical intelligent assistant that listens, speaks, perceives its surroundings and brings ATHRON into real-world environments.',
    path: '/evo',
  },
];

export type PhoneScreenId = 'conversation' | 'voice' | 'tasks' | 'memory' | 'dashboard' | 'core';

export interface PhoneScreen {
  id: PhoneScreenId;
  label: string;
  tag: string;
  title: string;
  caption: string;
}

export const PHONE_SCREENS: PhoneScreen[] = [
  {
    id: 'conversation',
    label: 'Conversation',
    tag: 'DIALOGUE',
    title: 'Talk with ATHRON',
    caption: 'Natural text and voice conversation inside a mobile application.',
  },
  {
    id: 'voice',
    label: 'Voice',
    tag: 'LISTENING',
    title: 'Speak naturally',
    caption: 'A voice-first interface with a live listening presence.',
  },
  {
    id: 'tasks',
    label: 'Agentic tasks',
    tag: 'EXECUTION',
    title: 'See every step',
    caption: 'Transparent progress while ATHRON organises and acts.',
  },
  {
    id: 'memory',
    label: 'Memory',
    tag: 'CONTEXT',
    title: 'Remembers what matters',
    caption: 'Context carried forward so you never have to start again.',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    tag: 'OVERVIEW',
    title: 'Your day, composed',
    caption: 'A clear application dashboard shaped around your priorities.',
  },
  {
    id: 'core',
    label: 'Core',
    tag: 'IDENTITY',
    title: 'The intelligence core',
    caption: 'A visual representation of the ATHRON intelligence within the app.',
  },
];

export interface ChatLine {
  from: 'user' | 'athron';
  text: string;
  time?: string;
}

export const DEMO_CONVERSATION: ChatLine[] = [
  {
    from: 'user',
    text: 'ATHRON, help me organise my day.',
    time: '09:14',
  },
  {
    from: 'athron',
    text: "I've organised your priorities and prepared your schedule. Your first focus block starts at 10:00.",
    time: '09:14',
  },
  {
    from: 'user',
    text: 'Move the afternoon review to tomorrow.',
    time: '09:15',
  },
  {
    from: 'athron',
    text: 'Done. I have kept your study block intact and noted the change for tomorrow.',
    time: '09:15',
  },
];

export interface DemoTask {
  label: string;
  detail: string;
  state: 'done' | 'active' | 'waiting';
}

export const DEMO_TASKS: DemoTask[] = [
  { label: 'Read your priorities', detail: 'From today’s notes', state: 'done' },
  { label: 'Check schedule conflicts', detail: 'Two items overlapped', state: 'done' },
  { label: 'Prepare focused timeline', detail: 'Reserving deep work time', state: 'active' },
  { label: 'Summarise changes', detail: 'Ready to confirm', state: 'waiting' },
];

export const DEMO_MEMORY = [
  { label: 'Preference', value: 'Morning focus blocks' },
  { label: 'Context', value: 'Preparing for a design review' },
  { label: 'Reminder', value: 'Afternoon review → tomorrow' },
];

export interface EvoHighlight {
  id: string;
  index: string;
  title: string;
  description: string;
  signal: string;
}

export const EVO_HIGHLIGHTS: EvoHighlight[] = [
  {
    id: 'voice',
    index: '01',
    title: 'Voice interaction',
    description:
      'EVO speaks and listens in natural conversation, bringing a human rhythm to interaction with intelligence.',
    signal: 'SPEAK · LISTEN · RESPOND',
  },
  {
    id: 'perception',
    index: '02',
    title: 'Environmental perception',
    description:
      'It reads its surroundings and responds to the space and people around it, rather than existing behind a screen.',
    signal: 'SEE · SENSE · UNDERSTAND',
  },
  {
    id: 'presence',
    index: '03',
    title: 'Physical interaction',
    description:
      'Designed to move through real environments and assist in ways a purely digital interface cannot.',
    signal: 'MOVE · ASSIST · ENGAGE',
  },
  {
    id: 'intelligence',
    index: '04',
    title: 'Connected, yet its own',
    description:
      'EVO receives information from central ATHRON intelligence and also carries its own specialised intelligence for physical interaction.',
    signal: 'ATHRON ↔ EVO',
  },
];

export const EVO_ENVIRONMENTS = [
  {
    name: 'Educational spaces',
    detail: 'Welcoming visitors, answering questions and supporting everyday campus life.',
  },
  {
    name: 'Collaborative environments',
    detail: 'Acting as a shared point of interaction between people and digital tools.',
  },
  {
    name: 'Connected spaces',
    detail: 'Bringing a physical presence to places where ATHRON intelligence is integrated.',
  },
];
