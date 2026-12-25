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

export type PhoneScreenId = 'home' | 'conversation' | 'voice' | 'tasks' | 'memory' | 'dashboard' | 'core';

export interface PhoneScreen {
  id: PhoneScreenId;
  label: string;
  tag: string;
  title: string;
  caption: string;
}

export const PHONE_SCREENS: PhoneScreen[] = [
  {
    id: 'home',
    label: 'Home',
    tag: 'GREETING',
    title: 'A calm starting point',
    caption: 'A personal greeting and a clear invitation to speak or type.',
  },
  {
    id: 'conversation',
    label: 'Conversation',
    tag: 'DIALOGUE',
    title: 'Talk with ATHRON',
    caption: 'Natural conversation with clear, contextual replies.',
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
    id: 'core',
    label: 'Core',
    tag: 'IDENTITY',
    title: 'The intelligence core',
    caption: 'A visual representation of ATHRON intelligence within the app.',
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
    text: "What's on my schedule today?",
    time: '7:42 PM',
  },
  {
    from: 'athron',
    text: 'Your next class begins at 10:30 AM. You also have a project check-in at 2:00 PM.',
    time: '7:42 PM',
  },
];

export interface DemoPrompt {
  id: string;
  prompt: string;
  response: string;
  note: string;
}

export const WEB_DEMO_PROMPTS: DemoPrompt[] = [
  {
    id: 'schedule',
    prompt: "What's on my schedule?",
    response: 'Your next class begins at 10:30 AM. After that, you have a free hour before the 2:00 PM project check-in.',
    note: 'Schedule lookup (demo)',
  },
  {
    id: 'plan',
    prompt: 'Help me plan my day.',
    response: "I can block 9:00–10:00 AM for revision, keep 10:30 AM for class, and reserve 4:00 PM for your assignment draft.",
    note: 'Planning (demo)',
  },
  {
    id: 'remember',
    prompt: 'Remember this for later.',
    response: "Saved. I'll remember: \"Bring the lab record for tomorrow's session.\" You can ask me about it anytime.",
    note: 'Memory (demo)',
  },
  {
    id: 'campus',
    prompt: 'Find information about my campus.',
    response: 'The main office is in Block A, ground floor. Library hours today are 8:00 AM to 6:00 PM. Want directions?',
    note: 'Campus info (demo)',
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
  { label: 'Reminder', value: 'Bring lab record tomorrow' },
];

export interface WebCapability {
  id: string;
  title: string;
  description: string;
  icon: 'conversation' | 'memory' | 'autonomy' | 'devices' | 'vision';
  status: 'demo' | 'planned';
}

export const WEB_CAPABILITIES: WebCapability[] = [
  {
    id: 'conversation',
    title: 'Conversational Intelligence',
    description: 'Natural voice and text interaction designed to feel clear and human.',
    icon: 'conversation',
    status: 'demo',
  },
  {
    id: 'memory',
    title: 'Contextual Memory',
    description: 'Remembers preferences and context so conversations can continue naturally.',
    icon: 'memory',
    status: 'planned',
  },
  {
    id: 'autonomy',
    title: 'Autonomous Assistance',
    description: 'Helps plan, organise, and carry out everyday digital tasks.',
    icon: 'autonomy',
    status: 'planned',
  },
  {
    id: 'devices',
    title: 'Connected Devices',
    description: 'Designed to connect with ATHRON experiences across apps and devices.',
    icon: 'devices',
    status: 'planned',
  },
  {
    id: 'vision',
    title: 'Visual Understanding',
    description: 'Planned perception capabilities for understanding images and surroundings.',
    icon: 'vision',
    status: 'planned',
  },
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
    signal: 'SPEAK • LISTEN • RESPOND',
  },
  {
    id: 'perception',
    index: '02',
    title: 'Environmental perception',
    description:
      'It reads its surroundings and responds to the space and people around it, rather than existing behind a screen.',
    signal: 'SEE • SENSE • UNDERSTAND',
  },
  {
    id: 'presence',
    index: '03',
    title: 'Physical interaction',
    description:
      'Designed to move through real environments and assist in ways a purely digital interface cannot.',
    signal: 'MOVE • ASSIST • ENGAGE',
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

export type EvoState = 'idle' | 'listening' | 'responding';

export interface EvoStateInfo {
  id: EvoState;
  label: string;
  detail: string;
  status: string;
}

export const EVO_STATES: EvoStateInfo[] = [
  { id: 'idle', label: 'Idle', detail: 'Calm, present, and ready.', status: 'STANDING BY' },
  { id: 'listening', label: 'Listening', detail: 'Attentive to a person nearby.', status: 'LISTENING' },
  { id: 'responding', label: 'Responding', detail: 'Communicating with a clear voice.', status: 'RESPONDING' },
];

export interface EvoCapability {
  id: string;
  title: string;
  description: string;
  status: 'concept' | 'planned';
}

export const EVO_CAPABILITIES: EvoCapability[] = [
  {
    id: 'interaction',
    title: 'Human Interaction',
    description: 'Voice-based communication designed to feel natural and approachable.',
    status: 'concept',
  },
  {
    id: 'awareness',
    title: 'Environmental Awareness',
    description: 'Understanding surroundings through available sensors and perception systems.',
    status: 'planned',
  },
  {
    id: 'campus',
    title: 'Campus Assistance',
    description: 'Helping visitors navigate and locate campus facilities and information.',
    status: 'concept',
  },
  {
    id: 'presence',
    title: 'Physical Presence',
    description: 'Bringing ATHRON’s digital intelligence into real-world spaces.',
    status: 'concept',
  },
  {
    id: 'connected',
    title: 'Connected Intelligence',
    description: 'Communicating with ATHRON Web and other connected ATHRON systems.',
    status: 'planned',
  },
];

export interface EvoScenarioStep {
  id: string;
  speaker: 'student' | 'evo';
  text: string;
  caption: string;
}

export const EVO_SCENARIO: EvoScenarioStep[] = [
  {
    id: 'approach',
    speaker: 'student',
    text: 'A student approaches ATHRON EVO at the campus entrance.',
    caption: 'Approach',
  },
  {
    id: 'welcome',
    speaker: 'evo',
    text: "Hello. Welcome to campus. How can I help you today?",
    caption: 'Welcome',
  },
  {
    id: 'question',
    speaker: 'student',
    text: "Where can I find Lab 204?",
    caption: 'Question',
  },
  {
    id: 'answer',
    speaker: 'evo',
    text: "Lab 204 is in Block B, second floor. Take the main corridor and turn left at the stairs.",
    caption: 'Guidance',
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
