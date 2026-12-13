import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { journals, publications, themeFilters, type Theme } from '../data/publications';
import { authorLine, bibtexFor, copyText } from '../lib/bibtex';
import { readyForTranslation, announce } from '../lib/events';

export function CopyBibtex({ pubKey, className = 'btn btn-sm' }: { pubKey: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'fail'>('idle');
  const pub = publications.find((p) => p.key === pubKey);
  if (!pub) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const ok = await copyText(bibtexFor(pub));
        setState(ok ? 'done' : 'fail');
        announce(ok ? 'BibTeX copied to the clipboard' : 'Copying failed');
        window.setTimeout(() => setState('idle'), 1800);
      }}
    >
      {state === 'done' ? 'BibTeX copied' : state === 'fail' ? 'Copy failed' : 'Copy BibTeX'}
    </button>
  );
}

export default function Publications() {
  const [theme, setTheme] = useState<'all' | Theme>('all');
  const [hydrated, setHydrated] = useState(false);
  const reduced = useReducedMotion();
  const shown = publications.filter((p) => theme === 'all' || p.themes.includes(theme));

  useEffect(() => {
    setHydrated(true);
  }, []);

  return (
    <div ref={readyForTranslation} data-wait-tr={hydrated ? undefined : ''} className="pubs">
      <div className="ledger-bar">
        <div className="seg" role="group" aria-label="Filter by theme">
          {themeFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={theme === f.id}
              onClick={() => {
                setTheme(f.id);
                const n = publications.filter((p) => f.id === 'all' || p.themes.includes(f.id)).length;
                announce(`${n} ${n === 1 ? 'paper' : 'papers'} shown`);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p className="kicker num" aria-hidden="true">
          {String(shown.length).padStart(2, '0')} / {String(publications.length).padStart(2, '0')}
        </p>
      </div>

      <ol className="pub-list">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((p) => {
            const authors = authorLine(p);
            const where = [p.journal, p.volume && (p.number ? `${p.volume}(${p.number})` : p.volume), p.pages, p.note]
              .filter(Boolean)
              .join(', ');
            return (
              <motion.li
                key={p.key}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
                className="pub"
              >
                <span className="pub-year mono num">{p.year}</span>
                <div className="pub-body">
                  <h3 className="pub-title">
                    <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener">
                      {p.titleHtml ? <span dangerouslySetInnerHTML={{ __html: p.titleHtml }} /> : p.title}
                    </a>
                  </h3>
                  {authors && <p className="pub-authors">{authors}</p>}
                  <p className="pub-where">
                    <i>{where}</i>
                  </p>
                </div>
                <div className="pub-actions">
                  <a className="doi" href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener">
                    doi:{p.doi}
                  </a>
                  <CopyBibtex pubKey={p.key} />
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>

      <div className="journals">
        <p className="kicker">Journals we have published in</p>
        <ul className="journal-grid">
          {journals.map((j) => (
            <li key={j}>{j}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
