import { useRef, useState, type KeyboardEvent } from 'react';
import { skillGroups } from '../data/skills';
import { Heading } from '../components/Heading';
import { scene } from '../lib/scene';

export function Skills() {
  const [at, setAt] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const pick = (i: number) => { setAt(i); scene.skill = skillGroups[i].id; scene.invalidate(); };
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + skillGroups.length) % skillGroups.length;
    pick(next);
    (tabs.current!.children[next] as HTMLElement).focus();
  };
  const group = skillGroups[at];

  return (
    <section id="skills" className="skills wrap" data-anchor="skills-section">
      <Heading>My technical universe</Heading>
      <div className="skills-grid">
        <div className="skills-tabs" role="tablist" aria-label="Skill areas" ref={tabs} onKeyDown={keys}>
          {skillGroups.map((g, i) => (
            <button key={g.id} type="button" role="tab" id={`tab-${g.id}`} aria-selected={i === at} aria-controls="skill-panel" tabIndex={i === at ? 0 : -1} onClick={() => pick(i)}>
              {g.name}
            </button>
          ))}
        </div>
        <div className="skills-shape" data-anchor="skills" aria-hidden="true" />
        <div className="skills-panel" role="tabpanel" id="skill-panel" aria-labelledby={`tab-${group.id}`} key={group.id}>
          <p className="skills-note">{group.note}</p>
          <dl>
            {group.skills.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.usedIn}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}
