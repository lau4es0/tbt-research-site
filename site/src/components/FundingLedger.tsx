import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { funderFilters, grants, type Funder } from '../data/grants';
import { tracks } from '../data/platform';
import { readyForTranslation, announce, scrollToHash } from '../lib/events';

export default function FundingLedger() {
  const [filter, setFilter] = useState<'all' | Funder>('all');
  const [hydrated, setHydrated] = useState(false);
  const reduced = useReducedMotion();
  const shown = grants.filter((g) => filter === 'all' || g.funders.includes(filter));

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    const onGrant = () => {
      const match = grants.find(g => location.hash === '#grant-' + g.id);
      if (match && !shown.includes(match)) {
        setFilter('all');
        requestAnimationFrame(() => document.getElementById('grant-' + match.id)?.scrollIntoView());
      }
    };
    window.addEventListener('hashchange', onGrant);
    return () => window.removeEventListener('hashchange', onGrant);
  }, [shown]);

  const pick = (id: 'all' | Funder) => {
    setFilter(id);
    const n = grants.filter((g) => id === 'all' || g.funders.includes(id)).length;
    announce(`${n} ${n === 1 ? 'grant' : 'grants'} shown`);
  };

  return (
    <div ref={readyForTranslation} data-wait-tr={hydrated ? undefined : ''} className="ledger">
      <div className="ledger-bar">
        <div className="seg" role="group" aria-label="Filter by funder">
          {funderFilters.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => pick(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <p className="kicker num" aria-hidden="true">
          {String(shown.length).padStart(2, '0')} / {String(grants.length).padStart(2, '0')}
        </p>
      </div>

      <ol className="ledger-list">
        <li className="ledger-row ledger-head" aria-hidden="true">
          <span className="kicker">Programme</span>
          <span className="kicker">Project</span>
          <span className="kicker">Targets</span>
          <span className="kicker">Status</span>
        </li>
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((g) => (
            <motion.li
              key={g.id}
              id={`grant-${g.id}`}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
              className="ledger-row"
            >
              <span className="ledger-prog">
                <span className="ledger-name">{g.programme}</span>
                {g.code && <span className="mono ledger-code">{g.code}</span>}
              </span>
              <span className="ledger-title">
                {g.titleHtml ? <span dangerouslySetInnerHTML={{ __html: g.titleHtml }} /> : g.title}
                {g.note && <span className="ledger-note">{g.note}</span>}
                {g.tracks.length > 0 && (
                  <span className="ledger-tracks">
                    {g.tracks.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className="ledger-track"
                        data-track={t}
                        onClick={() => {
                          scrollToHash('#chapter-'+tracks.find(x=>x.id===t)!.chapter);
                        }}
                      >
                        {tracks.find((x) => x.id === t)?.label}
                      </button>
                    ))}
                  </span>
                )}
              </span>
              <span className="ledger-targets">
                {g.targets.length ? g.targets.map((t) => <span key={t} className="tag mono">{t}</span>) : <span className="muted">—</span>}
              </span>
              <span className={g.status === 'Active' ? 'ledger-status is-active' : 'ledger-status'}>{g.status ?? 'Funded'}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  );
}
