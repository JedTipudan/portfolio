// Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { validate } from '../src/lib/contact.ts';
import { projects } from '../src/data/projects.ts';
import { journey } from '../src/data/journey.ts';

test('contact form accepts a real message and explains what is missing', () => {
  assert.deepEqual(validate({ name: 'Ana', email: 'ana@mail.com', message: 'A site for my shop' }), {});
  assert.deepEqual(Object.keys(validate({ name: ' ', email: 'ana@mail', message: 'hi' })), ['name', 'email', 'message']);
});

test('every project screenshot exists in both sizes', () => {
  for (const p of projects) for (const s of p.shots) for (const end of ['', '-sm'])
    assert.ok(existsSync(`public/shots/${s.file}${end}.webp`), `Missing public/shots/${s.file}${end}.webp for ${p.name}`);
});

test('the portrait and the 3D files are in place', () => {
  for (const f of ['portrait.webp', 'models/bust.glb', 'models/props.glb', 'og.jpg']) assert.ok(existsSync(`public/${f}`), `Missing public/${f}`);
});

test('project addresses are unique and the journey only points to real projects', () => {
  const slugs = projects.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of journey) if (s.project) assert.ok(slugs.includes(s.project), `Unknown project: ${s.project}`);
});
