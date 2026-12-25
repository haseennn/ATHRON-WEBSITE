export interface NavItem {
  path: string;
  label: string;
  code: string;
  description: string;
  sectionId?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Home', code: '00', description: 'One intelligence. Multiple forms.' },
  { path: '/about', label: 'About ATHRON', code: '01', description: 'Identity, purpose and philosophy.' },
  { path: '/intelligence', label: 'ATHRON Intelligence', code: '02', description: 'The central intelligence.' },
  { path: '/philosophy', label: 'The Dialogue', code: '03', description: 'A philosophical encounter between two intelligences.' },
  { path: '/web', label: 'ATHRON Web', code: '04', description: 'Digital presence and mobile interaction.' },
  { path: '/evo', label: 'ATHRON EVO', code: '05', description: 'Physical presence and robotics.' },
  { path: '/team', label: 'Team', code: '06', description: 'The people behind ATHRON.' },
  { path: '/join', label: 'Join ATHRON', code: '07', description: 'Become part of the journey.' },
  { path: '/contact', label: 'Contact', code: '08', description: 'Reach the ATHRON team.' },
];

/** Minimal premium header navigation (Part B). */
export const HEADER_NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Vision', code: '01', description: 'The ATHRON vision.', sectionId: 'vision' },
  { path: '/philosophy', label: 'Dialogue', code: '02', description: 'A philosophical encounter between two intelligences.' },
  { path: '/web', label: 'ATHRON Web', code: '03', description: 'Digital presence and mobile interaction.' },
  { path: '/evo', label: 'EVO', code: '04', description: 'Physical presence and robotics.' },
  { path: '/team', label: 'Team', code: '05', description: 'The people behind ATHRON.' },
  { path: '/contact', label: 'Contact', code: '06', description: 'Reach the ATHRON team.' },
];
