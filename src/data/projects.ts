export type Status = 'Completed' | 'In development' | 'Prototype' | 'Concept';

export type Shot = { file: string; alt: string; caption: string; phone?: boolean };

export type Project = {
  slug: string;
  name: string;
  category: string;
  status: Status;
  /** One honest line on what the status means for this project. */
  statusNote: string;
  period: string;
  summary: string;
  description: string[];
  features: string[];
  stack: string[];
  credit?: string;
  repo?: string;
  live?: string;
  /** Files in public/shots. Each needs name.webp and a 720px name-sm.webp. The first is the cover. */
  shots: Shot[];
};

export const projects: Project[] = [
  {
    slug: 'kalawguide',
    name: 'KalawGuide',
    category: 'Tourism app and website',
    status: 'Completed',
    statusNote: 'Version 1.0, built for a hackathon and live on the web.',
    period: 'Nov to Dec 2026',
    summary: 'A travel guide for Mati City, Davao Oriental that tells visitors what things should really cost.',
    description: [
      'KalawGuide helps tourists find destinations, plan a budget and reach local businesses that an administrator has checked. It runs as a mobile app and as a website from one codebase.',
      'It takes no bookings or payments. Business owners list themselves, an admin verifies them, and visitors contact them directly.',
    ],
    features: [
      'Fair Fare Guide with the city’s official bao-bao and tricycle fares, plus a card you can show the driver',
      'Every price is labelled as verified or an estimate',
      'Trip planner, budget estimates and an expense tracker',
      'Travel assistant that still answers offline, from data saved on the device',
      'Separate spaces for tourists, business owners and administrators',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'SQLite', 'Leaflet', 'Jest', 'Figma'],
    credit: 'Team project for the ITMSD1 Inter-Class Mobile Hackathon.',
    repo: 'https://github.com/JedTipudan/KalawGuide',
    live: 'https://kalawguide.vercel.app',
    shots: [
      { file: 'kalawguide-home', alt: 'KalawGuide home page with Kiko the hornbill mascot over a photo of the Mati coastline', caption: 'Landing page with Kiko, the mascot' },
      { file: 'kalawguide-explore', alt: 'Grid of Mati City destinations with category and area filters', caption: 'Explore destinations by category and area' },
      { file: 'kalawguide-fares', alt: 'Fare guide listing routes and official prices in pesos', caption: 'Fair Fare Guide, based on the city ordinance' },
      { file: 'kalawguide-businesses', alt: 'Directory of local businesses with verified badges and prices', caption: 'Verified local businesses' },
      { file: 'kalawguide-mobile', alt: 'KalawGuide destinations on a phone', caption: 'On a phone', phone: true },
    ],
  },
  {
    slug: 'medikin',
    name: 'MediKin',
    category: 'Health and caregiving',
    status: 'In development',
    statusNote: 'Working web and Android apps, still being improved.',
    period: 'Dec 2026',
    summary: 'Medication schedules, alarms and stock for you and the people you care for, with or without internet.',
    description: [
      'MediKin keeps track of who took what, and when. You can manage your own medication, someone else’s, or both, and share the work with other caregivers.',
      'The web app and the native Android app both save to the device first. Changes wait in a queue and sync to one shared API when the connection returns.',
    ],
    features: [
      'Native Android alarms that work offline and come back after a restart',
      'Doses recorded as taken, given, skipped or missed',
      'Stock goes down by itself and warns you before it runs out',
      'Calendar, history and adherence reports for each person',
      'Administrators can manage accounts but never see anyone’s medication details',
    ],
    stack: ['PHP', 'MySQL', 'Kotlin', 'SQLite', 'JavaScript', 'IndexedDB', 'Docker'],
    repo: 'https://github.com/JedTipudan/Medikin',
    live: 'https://medikin-production.up.railway.app',
    shots: [
      { file: 'medikin-home', alt: 'MediKin landing page: Never wonder if a dose was taken', caption: 'Landing page' },
      { file: 'medikin-today', alt: 'Today screen with a medication timeline, adherence and low-stock alerts', caption: 'Today, with fictional demo data' },
      { file: 'medikin-calendar', alt: 'Monthly calendar with doses marked by status', caption: 'Calendar of recorded and missed doses' },
      { file: 'medikin-inventory', alt: 'Medication inventory table with stock levels and refill buttons', caption: 'Inventory and refills' },
      { file: 'medikin-mobile', alt: 'MediKin today screen on a phone', caption: 'On a phone', phone: true },
    ],
  },
  {
    slug: 'noctuaed',
    name: 'NoctuaEd',
    category: 'Learning app for children',
    status: 'In development',
    statusNote: 'Live and playable, with more languages planned.',
    period: 'Since Dec 2026',
    summary: 'An owl teacher named Nox who talks, plays and learns with children in English, Filipino and Cebuano.',
    description: [
      'NoctuaEd is a night-sky classroom for children. Nox, an AI teacher, guides them through lessons, games and daily goals in the language they speak at home.',
      'Parents own the account and create a profile for each child. There are no public profiles and no chats with strangers.',
    ],
    features: [
      'A talking AI teacher in three languages',
      '46 games with age ranges, from Dama and chess to phonics and logic puzzles',
      'Lessons by grade level across 20 subjects',
      'Magic Scanner that names the things around you',
      'Inclusive Corner with a picture talk board, feelings, calm breathing and letter tracing',
      'Day and night themes, and a word of the day in every language',
    ],
    stack: ['React', 'Vite', 'REST API', 'Web Speech API', 'Installable web app'],
    live: 'https://noctuaed.vercel.app',
    shots: [
      { file: 'noctuaed-home', alt: 'NoctuaEd home screen in Filipino with colorful tiles for the AI teacher, games, lessons and scanner', caption: 'A child’s home screen, in Filipino' },
      { file: 'noctuaed-welcome', alt: 'Welcome page with Nox the purple owl under a night sky: Hi! I am Nox!', caption: 'Meet Nox' },
      { file: 'noctuaed-games', alt: 'Grid of educational games with age ranges and difficulty', caption: 'Games by age and difficulty' },
      { file: 'noctuaed-learn', alt: 'Grid of school subjects for Grade 6', caption: 'Subjects for Grade 6' },
    ],
  },
  {
    slug: 'brylles-network',
    name: 'Brylle’s Network & Data Solution',
    category: 'Billing and client management',
    status: 'Completed',
    statusNote: 'Deployed as a private, sign-in only system.',
    period: 'Oct 2025 to Jun 2026',
    summary: 'A dashboard that shows an internet provider who has paid, who is due and who is overdue.',
    description: [
      'It began in October 2025 as a small Node.js panel with email reminders. In 2026 I rebuilt it as a full client management system.',
      'Clients, plans, locations and due dates live in one place and update in real time for everyone who is signed in.',
    ],
    features: [
      'Paid, unpaid and unsettled status worked out from each client’s due date',
      'Due dates handle short months, so a client billed on the 31st is never skipped',
      'Live updates across every open screen',
      'Employee, attendance and payroll pages',
      'Signs out automatically after ten minutes without activity',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Node.js', 'Express'],
    // repo: add the GitHub link here when the repository is ready to share.
    shots: [
      { file: 'brylle-dashboard', alt: 'Dashboard with totals for paid, unpaid and unsettled clients', caption: 'Overview, shown with sample clients' },
      { file: 'brylle-due', alt: 'Due dates table filtered to unpaid clients with days overdue', caption: 'Due dates and overdue days' },
      { file: 'brylle-clients', alt: 'Client list with plan, location and installation date', caption: 'Client records, shown with sample clients' },
    ],
  },
  {
    slug: 'guardian-transit',
    name: 'Guardian Transit',
    category: 'Student transport safety',
    status: 'Prototype',
    statusNote: 'Working full-stack prototype. Not currently hosted.',
    period: 'Oct 2026',
    summary: 'Parents see their child’s ride home as it happens, from pickup to arrival.',
    description: [
      'Guardian Transit connects students, parents and checked drivers. A ride only starts when the driver enters the student’s one-time PIN.',
      'During the trip, the parent watches the vehicle move on a live map in the browser. Location sharing stops when the ride ends.',
    ],
    features: [
      'One-time PIN for every pickup',
      'Live location over WebSockets, visible only to the connected guardian',
      'Drivers must submit documents and be approved before going online',
      'SOS button, hotlines and incident reports',
      'Installs to the home screen like an app',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'Socket.IO', 'Leaflet'],
    // repo: add the GitHub link here when the repository is ready to share.
    shots: [
      { file: 'guardian-home', alt: 'Guardian Transit landing page: Safe Rides. Connected Families.', caption: 'Landing page' },
      { file: 'guardian-how', alt: 'Four steps: book, verify, monitor, arrive safely', caption: 'How a ride works' },
      { file: 'guardian-register', alt: 'Sign-up form with student, parent and driver roles', caption: 'One sign-up for every role' },
      { file: 'guardian-mobile', alt: 'Guardian Transit landing page on a phone', caption: 'On a phone', phone: true },
    ],
  },
  {
    slug: 'baobao-finder',
    name: 'BaoBao DOrSU Finder',
    category: 'Campus transport',
    status: 'Prototype',
    statusNote: 'Front-end demo with sample rides and drivers.',
    period: 'Nov 2025',
    summary: 'Find a bao-bao at the campus gate, see how full it is and when it leaves.',
    description: [
      'A front-end prototype for students of Davao Oriental State University. Pick a destination or a gate, check the seats left, and follow the ride on a map.',
      'The rides are sample data. A small language model runs in the browser to power the help chat.',
    ],
    features: [
      'Search by destination or campus gate',
      'Seats taken and time to departure on every ride',
      'Ride tracker on a map',
      'Points and free rides for regular riders',
      'Help chat that runs in the browser',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Leaflet', 'Transformers.js'],
    credit: 'Team project.',
    repo: 'https://github.com/JedTipudan/DOrSU-Bao-Bao',
    live: 'https://jedtipudan.github.io/DOrSU-Bao-Bao/',
    shots: [
      { file: 'baobao-dashboard', alt: 'Dashboard of available bao-bao rides with seats and departure times', caption: 'Available rides' },
      { file: 'baobao-login', alt: 'Sign-in screen over a photo of the university', caption: 'Sign in' },
      { file: 'baobao-home', alt: 'BaoBao DOrSU home page: Ride Smart. Ride Safe.', caption: 'Home page' },
    ],
  },
  {
    slug: 'parkour-and-steal-an-egg',
    name: 'Parkour and Steal an Egg PH',
    category: 'Roblox game',
    status: 'In development',
    statusNote: 'Being built in Roblox Studio.',
    period: 'Ongoing',
    summary: 'A Roblox parkour game across the Philippines, where you race through each zone to hatch, steal and sell pets.',
    description: [
      'Every zone is a place in the Philippines. You start in Palawan Meadow, cross Mindoro River, climb the Mayon Highlands and reach Mt. Apo Mythic, and each one asks for more speed than the last.',
      'Between runs, players build up a base with their pets, fuse eggs into better ones, and spend their winnings in the plaza shops.',
    ],
    features: [
      'Themed parkour zones that open up as you get faster',
      'Pets to hatch, steal, collect and sell',
      'Egg fusion that turns three eggs into a better one',
      'Player bases with upgrades',
      'Shops for bats, boots, boosts and speed trails',
      'Leaderboards for money, speed and rebirths, plus a Christmas event',
    ],
    stack: ['Roblox Studio', 'Luau'],
    shots: [
      { file: 'egg-palawan', alt: 'Start of the course: a gate reading Zone 1 Palawan Meadow, with later zones glowing behind it', caption: 'Zone 1, Palawan Meadow' },
      { file: 'egg-mindoro', alt: 'Bright river course with wooden planks and palm trees under a sign reading Zone 2 Mindoro River', caption: 'Zone 2, Mindoro River' },
      { file: 'egg-mayon', alt: 'Red and orange volcano course under a sign reading Zone 3 Mayon Highlands', caption: 'Zone 3, Mayon Highlands' },
      { file: 'egg-apo', alt: 'Purple and gold course under a sign reading Zone 4 Mt. Apo Mythic', caption: 'Zone 4, Mt. Apo Mythic' },
      { file: 'egg-shops', alt: 'Snowy plaza with Fuse Eggs, Bat Shop and Item Shop stalls beside a Christmas portal', caption: 'The plaza, dressed for Christmas' },
    ],
  },
];
