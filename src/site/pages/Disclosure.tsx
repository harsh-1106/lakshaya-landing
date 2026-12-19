import { useEffect, useState } from 'react';
import { FileSearch, Search } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { DocCard, EmptyState } from '../components/ui';
import { DISCLOSURE_DOCS, QUICK_LINKS } from '../data/content';
import { siteApi, type DisclosureSection } from '../../services/contentApi';

const key = (s: string) => s.trim().toLowerCase();

/**
 * Details and PDFs added in the admin console come first, by section. A PDF added there replaces the
 * built-in document with the same title; the other built-in documents stay.
 */
export function DisclosurePage() {
  const [q, setQ] = useState('');
  const [sections, setSections] = useState<DisclosureSection[]>([]);
  useEffect(() => {
    siteApi.disclosures().then(setSections).catch(() => setSections([]));
  }, []);

  const n = key(q);
  const added = new Set(sections.flatMap((s) => s.items.filter((i) => i.file).map((i) => key(i.title))));
  const builtIn = DISCLOSURE_DOCS.map((d, i) => ({ ...d, n: i + 1 })).filter((d) => !added.has(key(d.title)));
  const shown = sections.map((s) => ({ ...s, items: s.items.filter((i) => key(`${i.title} ${i.value ?? ''}`).includes(n)) })).filter((s) => s.items.length);
  const list = builtIn.filter((d) => key(d.title).includes(n));

  return (
    <PageShell
      group="Quick Links"
      title="Mandatory Public Disclosure"
      lead="Affiliation, safety certificates, fee structure, academic calendar and other statutory documents."
      siblings={QUICK_LINKS}
      path="/mandatory-public-disclosure"
    >
      <div className="toolbar">
        <div className="search">
          <Search aria-hidden="true" />
          <label htmlFor="doc-q" className="visually-hidden">
            Search documents
          </label>
          <input id="doc-q" className="input" type="search" placeholder="Search documents" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <span className="result-count">{builtIn.length + added.size} documents · PDF</span>
      </div>
      <div className="stack" style={{ ['--gap' as string]: '40px' }}>
        {shown.map((s) => {
          const facts = s.items.filter((i) => i.value);
          const docs = s.items.filter((i) => i.file);
          return (
            <section key={s.section}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: 18 }}>{s.section}</h2>
              {facts.length > 0 && (
                <dl className="dl" style={{ marginBottom: docs.length ? 20 : 0 }}>
                  {facts.map((i) => (
                    <div key={i.id}>
                      <dt>{i.title}</dt>
                      <dd>{i.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {docs.length > 0 && (
                <div className="docs">
                  {docs.map((i) => (
                    <DocCard key={i.id} title={i.title} href={i.file!.url} meta="PDF" />
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {list.length > 0 && (
          <section>
            {shown.length > 0 && <h2 style={{ fontSize: '1.4rem', marginBottom: 18 }}>Other documents</h2>}
            <div className="docs">
              {list.map((d) => (
                <DocCard key={d.href} title={d.title} href={d.href} meta={`Document ${String(d.n).padStart(2, '0')}`} />
              ))}
            </div>
          </section>
        )}
        {!shown.length && !list.length && <EmptyState icon={FileSearch} title="No documents match your search" />}
      </div>
    </PageShell>
  );
}
