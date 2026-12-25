import type { Formation } from '../three/formations';

/** `usedIn` is the proof: where the skill shows up in your public code. */
export type Skill = { name: string; usedIn: string };
export type SkillGroup = { id: Formation; name: string; note: string; skills: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    id: 'window', name: 'Frontend', note: 'The part people see and touch.',
    skills: [
      { name: 'React', usedIn: 'NoctuaEd, Guardian Transit' },
      { name: 'Next.js', usedIn: 'Brylle’s Network, DOrSU IT Quest' },
      { name: 'TypeScript', usedIn: 'KalawGuide, Guardian Transit' },
      { name: 'JavaScript', usedIn: 'MediKin, MonkiHub' },
      { name: 'Tailwind CSS', usedIn: 'Guardian Transit, Brylle’s Network' },
      { name: 'HTML and CSS', usedIn: 'MediKin, BaoBao DOrSU Finder' },
    ],
  },
  {
    id: 'layers', name: 'Backend', note: 'Rules, requests and real-time events.',
    skills: [
      { name: 'PHP', usedIn: 'MediKin' },
      { name: 'Node.js and Express', usedIn: 'Guardian Transit, MonkiHub' },
      { name: 'Java and Spring Boot', usedIn: 'Gia Family Control, Gia Store' },
      { name: 'Socket.IO', usedIn: 'Guardian Transit, MonkiHub' },
      { name: 'Apache Kafka', usedIn: 'MonkiHub, RavenSync' },
      { name: 'REST APIs', usedIn: 'MediKin, Guardian Transit' },
    ],
  },
  {
    id: 'phone', name: 'Mobile', note: 'Apps that live in a pocket.',
    skills: [
      { name: 'React Native', usedIn: 'KalawGuide, SupplyVault' },
      { name: 'Expo', usedIn: 'KalawGuide, DOrSU Campus Pass' },
      { name: 'Kotlin for Android', usedIn: 'MediKin, Gia Family Control' },
      { name: 'Flutter', usedIn: 'Gia Store' },
    ],
  },
  {
    id: 'cylinder', name: 'Databases', note: 'Where everything is remembered.',
    skills: [
      { name: 'MySQL', usedIn: 'MediKin, Gia Family Control' },
      { name: 'PostgreSQL', usedIn: 'Guardian Transit' },
      { name: 'SQLite', usedIn: 'KalawGuide, MediKin' },
      { name: 'Supabase', usedIn: 'Brylle’s Network, CIS Portal' },
      { name: 'MongoDB', usedIn: 'RavenSync' },
      { name: 'Prisma', usedIn: 'Guardian Transit' },
    ],
  },
  {
    id: 'spiral', name: 'UI and UX', note: 'Making the next step obvious.',
    skills: [
      { name: 'Figma', usedIn: 'KalawGuide, Guardian Transit' },
      { name: 'Responsive layouts', usedIn: 'KalawGuide, MediKin' },
      { name: 'Light and dark themes', usedIn: 'MediKin, Guardian Transit' },
      { name: 'Installable web apps', usedIn: 'NoctuaEd, KalawGuide' },
    ],
  },
  {
    id: 'knot', name: 'Creative', note: 'Games, 3D and things that move.',
    skills: [
      { name: 'Three.js', usedIn: 'This website' },
      { name: 'GLSL shaders', usedIn: 'This website' },
      { name: 'Roblox Studio and Luau', usedIn: 'Parkour and Steal an Egg PH' },
    ],
  },
  {
    id: 'gem', name: 'Tools', note: 'What ships it.',
    skills: [
      { name: 'Git and GitHub', usedIn: 'Everything' },
      { name: 'Docker', usedIn: 'MediKin, RavenSync' },
      { name: 'Vercel', usedIn: 'KalawGuide, Brylle’s Network' },
      { name: 'Railway', usedIn: 'MediKin' },
      { name: 'Postman', usedIn: 'MediKin' },
      { name: 'Jest', usedIn: 'KalawGuide' },
    ],
  },
];
