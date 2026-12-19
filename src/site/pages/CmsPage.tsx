import { FileText } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Arrow, DocCard, EmptyState } from '../components/ui';
import { Link } from '../router';
import type { FileRef, PageBlock, SitePage } from '../../services/contentApi';

// Pages the school builds in the admin console (Website Pages). The text is cleaned by the backend when saved.

const GROUP: Record<SitePage['section'], string> = {
  about: 'Lakshaya',
  policies: 'Policies',
  curriculum: 'Curriculum',
  facilities: 'Facility',
  admissions: 'Admissions',
  custom: 'Lakshaya',
};

function Block({ block, files }: { block: PageBlock; files: Record<string, FileRef | null> }) {
  switch (block.type) {
    case 'richText':
      return <div className="prose cms-text" dangerouslySetInnerHTML={{ __html: block.data.html }} />;
    case 'image': {
      const file = files[block.data.fileId];
      if (!file) return null;
      return (
        <figure className="cms-figure">
          <img src={file.url} width={file.width ?? undefined} height={file.height ?? undefined} alt={block.data.alt ?? ''} loading="lazy" />
          {block.data.caption && <figcaption>{block.data.caption}</figcaption>}
        </figure>
      );
    }
    case 'gallery':
      return (
        <div className="cms-gallery">
          {(block.data.fileIds ?? []).map((id) => files[id] && <img key={id} src={files[id].mediumUrl} alt="" loading="lazy" />)}
        </div>
      );
    case 'cards':
      return (
        <section>
          {block.data.title && <h2 style={{ marginBottom: 24 }}>{block.data.title}</h2>}
          <div className="grid grid-3">
            {block.data.items.map((c, i) => {
              const file = c.fileId ? files[c.fileId] : null;
              return (
                <article key={i} className="card hover">
                  {file && <img className="cms-card-img" src={file.mediumUrl} alt="" loading="lazy" />}
                  <h3 style={{ fontSize: '1.1rem' }}>{c.title}</h3>
                  {c.text && <p style={{ marginTop: 8 }}>{c.text}</p>}
                  {c.link && (
                    <Link to={c.link} className="text-link" style={{ marginTop: 12 }}>
                      Read more <Arrow />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      );
    case 'faq':
      return (
        <div className="cms-faq">
          {block.data.items.map((f, i) => (
            <details key={i}>
              <summary>{f.question}</summary>
              <div className="cms-text" dangerouslySetInnerHTML={{ __html: f.answer }} />
            </details>
          ))}
        </div>
      );
    case 'download':
      return (
        <div className="docs">
          {block.data.items.map((d, i) => {
            const file = files[d.fileId];
            return file && <DocCard key={i} title={d.title} href={file.url} meta="PDF" />;
          })}
        </div>
      );
    case 'video':
      return (
        <div className="video">
          <iframe src={`https://www.youtube-nocookie.com/embed/${block.data.youtubeId}?rel=0`} title={block.data.title || 'Video'} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
      );
    case 'cta':
      return (
        <div className="card navy cms-cta">
          <div>
            <h3>{block.data.title}</h3>
            {block.data.text && <p style={{ marginTop: 8 }}>{block.data.text}</p>}
          </div>
          <Link to={block.data.link} className="btn gold">
            {block.data.buttonLabel} <Arrow />
          </Link>
        </div>
      );
  }
}

export function CmsPage({ page }: { page: SitePage }) {
  return (
    <PageShell group={GROUP[page.section] ?? 'Lakshaya'} title={page.title} lead={page.seo?.metaDescription} path={`/${page.slug}`}>
      {page.blocks.length ? (
        <div className="stack cms-page" style={{ ['--gap' as string]: '36px' }}>
          {page.blocks.map((b, i) => (
            <Block key={i} block={b} files={page.files} />
          ))}
        </div>
      ) : (
        <EmptyState icon={FileText} title="This page is being prepared">
          Please check again soon.
        </EmptyState>
      )}
    </PageShell>
  );
}
