export interface Capability {
  id: string;
  index: string;
  title: string;
  domain: 'Conversation' | 'Cognition' | 'Action' | 'Connection';
  description: string;
}

export const CAPABILITIES: Capability[] = [
  {
    id: 'voice-text',
    index: '01',
    title: 'Natural voice and text interaction',
    domain: 'Conversation',
    description:
      'Conversations that feel fluid and human — whether spoken aloud or typed into an application.',
  },
  {
    id: 'memory',
    index: '02',
    title: 'Long-term memory and context',
    domain: 'Cognition',
    description:
      'Remembering what matters over time so each exchange carries the context of the last.',
  },
  {
    id: 'autonomous',
    index: '03',
    title: 'Autonomous task execution',
    domain: 'Action',
    description:
      'Carrying out multi-step requests on behalf of a person, with clarity about what is happening.',
  },
  {
    id: 'planning',
    index: '04',
    title: 'Planning and decision-making',
    domain: 'Cognition',
    description:
      'Breaking goals into sensible steps, weighing options and adapting as circumstances change.',
  },
  {
    id: 'integrations',
    index: '05',
    title: 'External tools and application integration',
    domain: 'Connection',
    description:
      'Working alongside the applications people already use, rather than asking them to start over.',
  },
  {
    id: 'device-control',
    index: '06',
    title: 'Computer and device control',
    domain: 'Action',
    description:
      'Acting through software interfaces and connected devices when a task calls for it.',
  },
  {
    id: 'vision',
    index: '07',
    title: 'Vision and environmental perception',
    domain: 'Conversation',
    description:
      'Understanding surroundings through sight and sensing, especially in physical environments.',
  },
  {
    id: 'learning',
    index: '08',
    title: 'Learning from interactions',
    domain: 'Cognition',
    description:
      'Refining responses and understanding through experience with people and places.',
  },
  {
    id: 'device-mesh',
    index: '09',
    title: 'Communication between ATHRON-connected devices',
    domain: 'Connection',
    description:
      'Allowing digital and physical forms to share context and work as one coherent presence.',
  },
  {
    id: 'models',
    index: '10',
    title: 'Independent AI model development',
    domain: 'Cognition',
    description:
      'Shaping ATHRON’s own intelligence models around the needs of its digital and physical forms.',
  },
];

export const CAPABILITY_DOMAINS = ['Conversation', 'Cognition', 'Action', 'Connection'] as const;
