import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  journals,
  publications,
  quartileFilters,
  SHOW_QUARTILES,
  themeFilters,
  type Quartile,
  type Theme,
} from '../data/publications';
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

const fold = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'i').toLowerCase();

const hayFor = new Map(
  publications.map((p) => [
    p.key,
    fold([p.title, p.journal, p.doi, p.year, p.targets.join(' '), p.authors.map((a) => a.family).join(' ')].join(' ')),
  ]),
);

export default function Publications() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [theme, setTheme] = useState<'all' | Theme>('all');
  const [query, setQuery] = useState('');
  const [bulk, setBulk] = useState<'idle' | 'done' | 'fail'>('idle');
  const [quartile, setQuartile] = useState<'all' | Quartile>('all');
  const [hydrated, setHydrated] = useState(false);
  const reduced = useReducedMotion();

  const terms = fold(query).split(/\s+/).filter(Boolean);
  const textMatches = publications.filter((p) => terms.every((t) => hayFor.get(p.key)!.includes(t)));
  const themeMatches = textMatches.filter((p) => theme === 'all' || p.themes.includes(theme));
  const shown = themeMatches.filter((p) => quartile === 'all' || p.quartile === quartile);
  const filtered = theme !== 'all' || quartile !== 'all' || terms.length > 0;
  const reset = () => {
    setTheme('all');
    setQuartile('all');
    setQuery('');
    announce(`${publications.length} papers shown`);
  };

  const countForQuartile = (q: 'all' | Quartile) =>
    q === 'all' ? themeMatches.length : themeMatches.filter((p) => p.quartile === q).length;

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (rootRef.current) {
      queueMicrotask(() => {
        (window as unknown as { __tbtTranslate?: (n: HTMLElement) => void }).__tbtTranslate?.(rootRef.current!);
      });
    }
  }, [theme, quartile, query, bulk]);

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
        readyForTranslation(el);
      }}
      data-wait-tr={hydrated ? undefined : ''}
      className="pubs pubs-shell"
    >
      <div className="ledger-bar pubs-filter-bar">
        <div className="pubs-filter-groups">
          <div className="seg" role="group" aria-label="Filter by theme">
            {themeFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={theme === f.id}
                onClick={() => {
                  setTheme(f.id);
                  const n = textMatches.filter(
                    (p) => (f.id === 'all' || p.themes.includes(f.id)) && (quartile === 'all' || p.quartile === quartile),
                  ).length;
                  announce(`${n} ${n === 1 ? 'paper' : 'papers'} shown`);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {SHOW_QUARTILES && (
          <div className="pub-q-bar" role="group" aria-label="Filter by WoS JCR quartile">
            {quartileFilters.map((qf) => {
              const cnt = countForQuartile(qf.id);
              const isAll = qf.id === 'all';
              const qClass = isAll ? 'all' : qf.id.toLowerCase();
              return (
                <button
                  key={qf.id}
                  type="button"
                  className={`pub-q-pill pub-q-pill--${qClass}`}
                  aria-pressed={quartile === qf.id}
                  onClick={() => {
                    setQuartile(qf.id);
                    const n = countForQuartile(qf.id);
                    announce(`${n} ${n === 1 ? 'paper' : 'papers'} shown`);
                  }}
                >
                  <span>{qf.label}</span>
                  <span className="pub-q-count mono num">{cnt}</span>
                </button>
              );
            })}
          </div>
          )}
        </div>

        <div className="pubs-tools">
          <label className="pubs-search">
            <span className="visually-hidden">Search the papers</span>
            <input
              type="search"
              value={query}
              placeholder="Search title, author, journal or DOI"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn btn-sm"
            disabled={shown.length === 0}
            onClick={async () => {
              const ok = await copyText(shown.map((p) => bibtexFor(p)).join('\n\n'));
              setBulk(ok ? 'done' : 'fail');
              announce(ok ? 'BibTeX copied to the clipboard' : 'Copying failed');
              window.setTimeout(() => setBulk('idle'), 1800);
            }}
          >
            {bulk === 'done' ? 'BibTeX copied' : bulk === 'fail' ? 'Copy failed' : filtered ? 'Copy shown as BibTeX' : 'Copy all as BibTeX'}
          </button>
        </div>
      </div>

      <p className="pubs-counter num" aria-hidden="true">
        {`${shown.length} of ${publications.length} papers`}
      </p>

      {shown.length === 0 ? (
        <div className="pub-empty">
          <p>No paper matches this search and theme.</p>
          <button type="button" className="btn btn-sm" onClick={reset}>
            Show all papers
          </button>
        </div>
      ) : (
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
                  <div className="pub-meta-col">
                    <span className="pub-year num">{p.year}</span>
                    {SHOW_QUARTILES && (
                    <span
                      className={`pub-q pub-q--${p.quartile.toLowerCase()} mono`}
                      title={`Clarivate Web of Science JCR (2025): ${p.quartile}`}
                    >
                      {p.quartile}
                    </span>
                    )}
                  </div>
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
      )}

      {SHOW_QUARTILES && <p className="pub-jcr-note mono">Journal quartiles reflect Clarivate Web of Science JCR (2025).</p>}

      <details className="journals">
        <summary>
          Journals we have published in <span className="num">({journals.length})</span>
        </summary>
        <ul className="journal-grid">
          {journals.map((j) => (
            <li key={j}>{j}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
