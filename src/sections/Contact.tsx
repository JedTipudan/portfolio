import { useEffect, useRef, useState, type FormEvent } from 'react';
import { profile, socials } from '../data/profile';
import { send, validate, type Errors, type Message } from '../lib/contact';
import { scene } from '../lib/scene';
import { Icon, Mark } from '../components/ui';

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT as string | undefined;
const EMPTY: Message = { name: '', email: '', message: '' };
type Result = { kind: 'idle' | 'busy' | 'sent' | 'draft' | 'copied' | 'error'; text?: string };

const FIELDS = [
  { id: 'name', label: 'Your name', type: 'text', auto: 'name' },
  { id: 'email', label: 'Your email', type: 'email', auto: 'email' },
  { id: 'message', label: 'Your idea', type: 'area', auto: 'off' },
] as const;

function CopyEmail() {
  const [state, set] = useState<'' | 'done' | 'fail'>('');
  if (!profile.email) {
    return import.meta.env.DEV ? <p className="todo-line">Add <code>email</code> in src/data/profile.ts to show your address and a copy button here.</p> : null;
  }
  const copy = async () => {
    set(await navigator.clipboard.writeText(profile.email).then(() => 'done' as const, () => 'fail' as const));
    setTimeout(() => set(''), 2500);
  };
  return (
    <p className="copy-email">
      <a href={`mailto:${profile.email}`}>{profile.email}</a>
      <button type="button" className="button" onClick={copy}><Icon name={state === 'done' ? 'check' : 'copy'} />{state === 'done' ? 'Copied' : 'Copy email'}</button>
      <span role="status">{state === 'fail' && 'Your browser blocked copying. Select the address instead.'}</span>
    </p>
  );
}

export function Contact() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<Result>({ kind: 'idle' });
  const form = useRef<HTMLFormElement>(null);

  // Each finished field moves the pane along: the sculpture turns from wire into metal.
  useEffect(() => {
    scene.form = 1 - Object.keys(validate(values)).length / 3;
    scene.invalidate();
  }, [values]);

  const change = (id: keyof Message, v: string) => {
    const next = { ...values, [id]: v };
    setValues(next);
    if (errors[id]) setErrors({ ...errors, [id]: validate(next)[id] });
    if (result.kind !== 'idle') setResult({ kind: 'idle' });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = FIELDS.find((f) => found[f.id]);
    if (first) { form.current!.querySelector<HTMLElement>(`#${first.id}`)!.focus(); return; }

    if (ENDPOINT) {
      setResult({ kind: 'busy' });
      try {
        await send(ENDPOINT, values);
        setResult({ kind: 'sent', text: 'Your message was sent. Thank you.' });
        setValues(EMPTY);
      } catch {
        setResult({ kind: 'error', text: 'Your message wasn’t sent. Check your connection and try again, or use one of the links on this page.' });
      }
      return;
    }
    const text = `${values.message}\n\n${values.name}\n${values.email}`;
    if (profile.email) {
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`An idea from ${values.name}`)}&body=${encodeURIComponent(text)}`;
      setResult({ kind: 'draft', text: 'Your email app should open with the message ready. It isn’t sent until you press send there.' });
      return;
    }
    const ok = await navigator.clipboard.writeText(text).then(() => true, () => false);
    setResult(ok
      ? { kind: 'copied', text: 'Message copied, not sent. Paste it to me on Instagram or Facebook.' }
      : { kind: 'error', text: 'Your browser blocked copying. Message me on Instagram or Facebook instead.' });
  };

  const action = ENDPOINT ? 'Send message' : profile.email ? 'Write the email' : 'Copy message';

  return (
    <section id="contact" className="contact wrap">
      <div className="contact-stage" data-anchor="contact"><Mark className="poster" width={0.3} /></div>
      <h2><span>Have an idea?</span> <span>Let’s make it real.</span></h2>
      <div className="contact-grid">
        <form ref={form} onSubmit={submit} noValidate>
          {FIELDS.map((f) => {
            const shared = {
              id: f.id, name: f.id, value: values[f.id], autoComplete: f.auto, required: true,
              'aria-invalid': !!errors[f.id], 'aria-describedby': errors[f.id] ? `${f.id}-error` : undefined,
            };
            return (
              <div className="field" key={f.id}>
                <label htmlFor={f.id}>{f.label}</label>
                {f.type === 'area'
                  ? <textarea rows={4} {...shared} onChange={(e) => change(f.id, e.target.value)} />
                  : <input type={f.type} {...shared} onChange={(e) => change(f.id, e.target.value)} />}
                {errors[f.id] && <p className="error" id={`${f.id}-error`}>{errors[f.id]}</p>}
              </div>
            );
          })}
          <button type="submit" className="button primary" disabled={result.kind === 'busy'}>{result.kind === 'busy' ? 'Sending' : action}</button>
          <p role="status" className="result" data-kind={result.kind}>{result.text}</p>
        </form>
        <div className="contact-links">
          <CopyEmail />
          <ul>
            {socials.map((s) => (
              <li key={s.name}><a href={s.url} target="_blank" rel="noreferrer me"><span>{s.name}</span><span>{s.handle}</span><Icon name="out" /></a></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
