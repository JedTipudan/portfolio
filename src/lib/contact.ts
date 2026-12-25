export type Message = { name: string; email: string; message: string };
export type Errors = Partial<Record<keyof Message, string>>;

export function validate(m: Message): Errors {
  const e: Errors = {};
  if (m.name.trim().length < 2) e.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.email.trim())) e.email = 'Enter an email address like name@example.com.';
  if (m.message.trim().length < 10) e.message = 'Write at least 10 characters about your idea.';
  return e;
}

/** Resolves only when the form service confirms it accepted the message. */
export async function send(endpoint: string, m: Message) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(m),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Form service answered ${res.status}`);
}
