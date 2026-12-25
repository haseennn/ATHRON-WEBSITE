export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  focus: string;
  signature: string;
  accent: 'gold' | 'blue' | 'red';
}

export const TEAM: TeamMember[] = [
  {
    id: 'haseen-khan',
    name: 'Haseen Khan',
    initials: 'HK',
    role: 'AI and Robotics — Team Lead',
    focus: 'Intelligence direction and physical embodiment',
    signature: '01 / LEAD',
    accent: 'gold',
  },
  {
    id: 'aditi-gupta',
    name: 'Aditi Gupta',
    initials: 'AG',
    role: 'Marketing and Designing Lead',
    focus: 'Brand expression, communication and visual identity',
    signature: '02 / DESIGN',
    accent: 'blue',
  },
  {
    id: 'harshit-dakle',
    name: 'Harshit Dakle',
    initials: 'HD',
    role: 'Research and Innovation Lead',
    focus: 'Exploring new ideas and future capability',
    signature: '03 / RESEARCH',
    accent: 'red',
  },
  {
    id: 'ved-parkhe',
    name: 'Ved Parkhe',
    initials: 'VP',
    role: 'Website and Application Lead',
    focus: 'Digital experience and application interfaces',
    signature: '04 / DIGITAL',
    accent: 'gold',
  },
];
