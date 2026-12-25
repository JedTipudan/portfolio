import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { socials } from '../data/profile';
import { projects } from '../data/projects';
import { useRouter } from '../lib/router';
import { Icon } from './ui';

/** Ctrl K (or ⌘ K): type a few letters, press Enter, and you're there. */
export function QuickJump({ sections }: { sections: readonly (readonly [string, string])[] }) {
  const { go } = useRouter();
  const box = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);

  const all = [
    ...sections.map(([id, label]) => ({ label, kind: 'Section', to: `/#${id}` })),
    ...projects.map((p) => ({ label: p.name, kind: 'Project', to: `/projects/${p.slug}` })),
    ...socials.map((s) => ({ label: s.name, kind: 'Profile', to: s.url })),
  ];
  const found = all.filter((x) => `${x.label} ${x.kind}`.toLowerCase().includes(query.trim().toLowerCase()));

  const open = () => { setQuery(''); setAt(0); box.current!.showModal(); };
  const pick = (to: string) => {
    box.current!.close();
    if (to.startsWith('http')) window.open(to, '_blank', 'noreferrer');
    else go(to);
  };

  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (box.current!.open) box.current!.close(); else open();
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);

  const keys = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && found.length) {
      e.preventDefault();
      const next = (at + step + found.length) % found.length;
      setAt(next);
      document.getElementById(`jump-${next}`)?.scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter' && found[at]) { e.preventDefault(); pick(found[at].to); }
  };

  return (
    <>
      <button type="button" className="nav-button nav-jump" onClick={open} aria-label="Quick jump" aria-keyshortcuts="Control+K Meta+K">
        <Icon name="search" /><kbd>Ctrl K</kbd>
      </button>
      <dialog ref={box} className="jump" aria-label="Quick jump" onClick={(e) => e.target === box.current && box.current!.close()}>
        <input
          type="text" role="combobox" aria-expanded="true" aria-controls="jump-list" aria-activedescendant={found[at] && `jump-${at}`} aria-label="Go to a section, project or profile"
          placeholder="Where to?" value={query} autoFocus spellCheck={false} autoComplete="off"
          onChange={(e) => { setQuery(e.target.value); setAt(0); }} onKeyDown={keys}
        />
        <ul id="jump-list" role="listbox" aria-label="Results">
          {found.map((x, i) => (
            <li key={x.to} id={`jump-${i}`} role="option" aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => pick(x.to)}>
              <span>{x.label}</span><small>{x.kind}</small>
            </li>
          ))}
        </ul>
        {!found.length && <p>Nothing matches “{query}”. Try a project name.</p>}
      </dialog>
    </>
  );
}
