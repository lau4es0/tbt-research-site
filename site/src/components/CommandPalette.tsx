import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { publications } from '../data/publications';
import { grants } from '../data/grants';
import { members, formerMembers } from '../data/people';
import { structures } from '../data/structures';
import { mailto, nav, site } from '../data/site';
import { TR } from '../i18n/dict';
import { bibtexFor, copyText } from '../lib/bibtex';
import { PALETTE_EVENT, announce, openInspector, scrollToHash } from '../lib/events';

type Kind = 'Section' | 'Publication' | 'Target' | 'Grant' | 'Person' | 'Structure';

type Item = {
  id: string;
  kind: Kind;
  title: string;
  meta: string;
  hay: string;
  hint: string;
  run: () => void | Promise<void>;
  doi?: string;
};

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .toLowerCase();

/** Proteins that have a structure in the inspector. */
const STRUCTURE_FOR: Record<string, string> = { KEAP1: '3WN7', NRF2: '3WN7', PIN1: '1PIN', NLRP3: '7ALV', 'PARP-1': '4UND' };

function buildIndex(close: () => void): Item[] {
  const go = (hash: string) => () => {
    close();
    window.setTimeout(() => scrollToHash(hash), 40);
  };
  const items: Item[] = [];

  nav.forEach((n) =>
    items.push({ id: `s-${n.href}`, kind: 'Section', title: n.label, meta: 'Jump to section', hay: n.label, hint: 'Go', run: go(n.href) }),
  );

  items.push({
    id: 'email-pi',
    kind: 'Section',
    title: 'Email the PI',
    meta: site.email,
    hay: 'email mail contact apply join collaborate student phd msc e-posta iletisim basvuru',
    hint: 'Write',
    run: () => {
      close();
      window.location.href = mailto('TBT Research Group');
    },
  });

  publications.forEach((p) =>
    items.push({
      id: `p-${p.key}`,
      kind: 'Publication',
      title: p.title,
      meta: `${p.year} · ${p.journal} · doi:${p.doi}`,
      hay: [p.title, p.journal, p.doi, p.year, p.targets.join(' '), p.authors.map((a) => a.family).join(' ')].join(' '),
      hint: 'Copy BibTeX',
      doi: p.doi,
      run: async () => {
        const ok = await copyText(bibtexFor(p));
        announce(ok ? `BibTeX for ${p.key} copied` : 'Copying failed');
      },
    }),
  );

  const targets = new Map<string, { pubs: number; grants: number }>();
  publications.forEach((p) => p.targets.forEach((t) => targets.set(t, { pubs: (targets.get(t)?.pubs ?? 0) + 1, grants: targets.get(t)?.grants ?? 0 })));
  grants.forEach((g) => g.targets.forEach((t) => targets.set(t, { pubs: targets.get(t)?.pubs ?? 0, grants: (targets.get(t)?.grants ?? 0) + 1 })));
  [...targets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([t, c]) => {
      const pdb = STRUCTURE_FOR[t];
      const counts = [c.pubs && `${c.pubs} ${c.pubs === 1 ? 'paper' : 'papers'}`, c.grants && `${c.grants} ${c.grants === 1 ? 'grant' : 'grants'}`]
        .filter(Boolean)
        .join(', ');
      items.push({
        id: `t-${t}`,
        kind: 'Target',
        title: t,
        meta: pdb ? `${counts} · structure ${pdb}` : counts,
        hay: t,
        hint: pdb ? 'Inspect in 3D' : 'Go to funding',
        run: pdb
          ? () => {
              close();
              window.setTimeout(() => openInspector(pdb), 60);
            }
          : go(c.grants ? '#funding' : '#work'),
      });
    });

  grants.forEach((g) =>
    items.push({
      id: `g-${g.id}`,
      kind: 'Grant',
      title: g.title,
      meta: [g.programme, g.code, g.status].filter(Boolean).join(' · '),
      hay: [g.programme, g.code, g.title, g.targets.join(' '), g.note].filter(Boolean).join(' '),
      hint: 'Go to funding',
      run: go('#funding'),
    }),
  );

  members.forEach((m) =>
    items.push({ id: `m-${m.name}`, kind: 'Person', title: m.name, meta: m.title, hay: `${m.name} ${m.title}`, hint: 'Go to people', run: go('#people') }),
  );
  formerMembers.forEach((m) =>
    items.push({
      id: `f-${m.name}`,
      kind: 'Person',
      title: m.name,
      meta: ['Former member', m.note].filter(Boolean).join(' · '),
      hay: `${m.name} former ${m.note ?? ''}`,
      hint: 'Go to people',
      run: go('#people'),
    }),
  );

  structures.forEach((s) =>
    items.push({
      id: `x-${s.id}`,
      kind: 'Structure',
      title: `${s.id} · ${s.title}`,
      meta: `${s.organism} · ${s.resolution}`,
      hay: `${s.id} ${s.title} ${s.organism} pdb structure 3d inspect`,
      hint: 'Inspect in 3D',
      run: () => {
        close();
        window.setTimeout(() => openInspector(s.id), 60);
      },
    }),
  );

  // A Turkish reader types Turkish, so the index carries both.
  return items.map((i) => ({ ...i, hay: fold([i.hay, TR[i.title], TR[i.kind], TR[i.hint]].filter(Boolean).join(' ')) }));
}

const ORDER: Kind[] = ['Section', 'Structure', 'Target', 'Publication', 'Grant', 'Person'];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const close = () => setOpen(false);
  const index = useMemo(() => buildIndex(() => setOpen(false)), []);

  useEffect(() => {
    const toggle = () => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen((o) => !o);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(PALETTE_EVENT, toggle);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(PALETTE_EVENT, toggle);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setCursor(0);
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const t = window.setTimeout(() => input.current?.focus(), 20);
    return () => {
      window.clearTimeout(t);
      lenis?.start();
      returnFocus.current?.focus?.();
    };
  }, [open]);

  const results = useMemo(() => {
    const tokens = fold(query).split(/\s+/).filter(Boolean);
    const matched = tokens.length
      ? index.filter((i) => tokens.every((t) => i.hay.includes(t)))
      : index.filter((i) => i.kind === 'Section' || i.kind === 'Structure');
    const grouped: { kind: Kind; items: Item[] }[] = [];
    ORDER.forEach((k) => {
      const items = matched.filter((i) => i.kind === k).slice(0, k === 'Publication' ? 8 : 6);
      if (items.length) grouped.push({ kind: k, items });
    });
    return grouped;
  }, [query, index]);

  const flat = results.flatMap((g) => g.items);
  const current = flat[Math.min(cursor, flat.length - 1)];

  useEffect(() => setCursor(0), [query]);
  useEffect(() => {
    if (!current) return;
    list.current?.querySelector(`[data-id="${CSS.escape(current.id)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [current]);

  const run = async (item: Item) => {
    await item.run();
    if (item.kind === 'Publication') {
      setFlash(item.id);
      window.setTimeout(() => setFlash(null), 1400);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, flat.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === 'Enter' && current) {
      e.preventDefault();
      if (current.doi && (e.metaKey || e.ctrlKey)) window.open(`https://doi.org/${current.doi}`, '_blank', 'noopener');
      else void run(current);
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="palette"
          className="palette-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <motion.div
            className="palette"
            role="dialog"
            aria-modal="true"
            aria-label="Search the site"
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -6, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
            onKeyDown={onKeyDown}
            data-lenis-prevent
          >
            <div className="palette-input">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <path d="M12.6 12.6 17 17" stroke="currentColor" strokeWidth="1.3" />
              </svg>
              <input
                ref={input}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search papers, DOIs, targets, grants, people"
                aria-label="Search"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={current ? `pal-${current.id}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="mono">esc</kbd>
            </div>

            <ul ref={list} id="palette-list" role="listbox" className="palette-list">
              {results.length === 0 && <li className="palette-empty">No matches for “{query}”. Try a DOI, a protein such as KEAP1, or a name.</li>}
              {results.map((g) => (
                <li key={g.kind} role="presentation">
                  <p className="palette-group kicker">{g.kind === 'Person' ? 'People' : `${g.kind}s`}</p>
                  <ul role="presentation">
                    {g.items.map((item) => {
                      const selected = current?.id === item.id;
                      return (
                        <li
                          key={item.id}
                          id={`pal-${item.id}`}
                          data-id={item.id}
                          role="option"
                          aria-selected={selected}
                          className="palette-item"
                          onMouseMove={() => setCursor(flat.indexOf(item))}
                          onClick={() => void run(item)}
                        >
                          <span className="palette-text">
                            <span className="palette-title">{item.title}</span>
                            <span className="palette-meta">{item.meta}</span>
                          </span>
                          <span className="palette-hint">
                            {flash === item.id ? 'Copied' : selected ? `↵ ${item.hint}` : ''}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
            <p className="palette-foot">
              <span>↑↓ move</span>
              <span>↵ select</span>
              <span>{typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl'}↵ open DOI</span>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
