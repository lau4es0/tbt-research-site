import type { Author, Publication } from '../data/publications';

const LEADER: Author = { family: 'Boyunegmez Tumer', given: 'Tugba' };

function escapeTex(value: string): string {
  return value
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/₂/g, '$_2$')
    .replace(/–/g, '--');
}

export function bibtexFor(p: Publication): string {
  const authors = p.authors.length
    ? p.authors.map((a) => `${a.family}, ${a.given}`).join(' and ')
    : `${LEADER.family}, ${LEADER.given} and others`;
  const fields: [string, string | undefined][] = [
    ['author', authors],
    ['title', `{${escapeTex(p.title)}}`],
    ['journal', escapeTex(p.journal)],
    ['year', String(p.year)],
    ['volume', p.volume],
    ['number', p.number],
    ['pages', p.pages?.replace('–', '--')],
    ['doi', p.doi],
    ['url', `https://doi.org/${p.doi}`],
  ];
  const body = fields
    .filter((f): f is [string, string] => Boolean(f[1]))
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(',\n');
  return `@article{${p.key},\n${body}\n}`;
}

/** Short author line for display: "Altunsoy S, Yılmaz YB, … Boyunegmez Tumer T". */
export function authorLine(p: Publication): string {
  if (!p.authors.length) return '';
  const short = (a: Author) =>
    `${a.family} ${a.given
      .split(/[\s-]+/)
      .map((n) => n[0])
      .join('')}`;
  const all = p.authors.map(short);
  return all.length > 4 ? `${all.slice(0, 3).join(', ')}, … ${all[all.length - 1]}` : all.join(', ');
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
