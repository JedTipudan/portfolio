/**
 * Dates come from the first commit of each public repository, or from Jed.
 * Add school, work or anything else by copying an entry.
 */
export type Step = { date: string; title: string; body: string; project?: string; url?: string };

export const journey: Step[] = [
  { date: 'October 2025', title: 'The first public repository', body: 'A small Node.js admin panel for Brylle’s Network & Data Solution, with email reminders for due dates.', project: 'brylles-network' },
  { date: 'November 2025', title: 'Java, hardware and a campus ride finder', body: 'Clearance request apps in Java, an RFID attendance build with Arduino and Python, and the BaoBao DOrSU Finder.', project: 'baobao-finder' },
  { date: 'February 2026', title: 'Rebuilding for real use', body: 'The Brylle’s panel became a full client management system with Next.js and Supabase.', project: 'brylles-network' },
  { date: 'April 2026', title: 'Going native on Android', body: 'Gia Family Control: a parental control app in Kotlin, with a Spring Boot backend and a React dashboard.' },
  { date: 'May 2026', title: 'Real-time systems', body: 'MonkiHub for team chat and tasks, then RavenSync for emergency alerts. Both pass messages through Apache Kafka.', url: 'https://github.com/JedTipudan/ravensync' },
  { date: 'October 2026', title: 'Live maps and safer rides', body: 'Guardian Transit put PINs, live locations and four kinds of users into one system.', project: 'guardian-transit' },
  { date: 'November 2026', title: 'A hackathon for Mati City', body: 'KalawGuide, built with a team for the ITMSD1 Inter-Class Mobile Hackathon.', project: 'kalawguide' },
  { date: 'December 2026', title: 'An owl that teaches', body: 'NoctuaEd: a learning app where children talk, play and study in English, Filipino and Cebuano.', project: 'noctuaed' },
  { date: 'December 2026', title: 'Care that works offline', body: 'MediKin: one API, a web app and a native Android app with offline alarms.', project: 'medikin' },
];
