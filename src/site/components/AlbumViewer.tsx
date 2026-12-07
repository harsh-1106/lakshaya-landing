import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, Pause, Play, X } from 'lucide-react';
import { siteApi, type Album, type AlbumItem } from '../../services/contentApi';

// Albums managed in the admin console, shown as an immersive, story-style viewer.

const AUTO_MS = 4500;

function Viewer({ album, onClose }: { album: Album; onClose: () => void }) {
  const [items, setItems] = useState<AlbumItem[] | null>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const touch = useRef<number | null>(null);
  const shown = (items ?? []).filter((x) => x.type === 'image' ? x.file : x.youtubeId);
  const n = shown.length;
  const go = useCallback((d: number) => setI((v) => (n ? (v + d + n) % n : 0)), [n]);

  useEffect(() => {
    siteApi.album(album.slug).then((a) => setItems(a.items)).catch(() => setItems([]));
  }, [album.slug]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  const cur = shown[i];
  const isVideo = cur?.type === 'video';
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const auto = playing && !isVideo && !reduced && n > 1;

  return (
    <div className="story" role="dialog" aria-modal="true" aria-label={album.title}>
      <div className="story-top">
        <div className="story-bars" aria-hidden="true">
          {shown.map((x, k) => (
            <span key={x.id} className={k < i ? 'done' : ''}>
              {k === i && <i key={`${i}-${playing}`} className={auto ? 'run' : ''} style={{ animationDuration: `${AUTO_MS}ms` }} onAnimationEnd={() => go(1)} />}
            </span>
          ))}
        </div>
        <div className="story-head">
          <div>
            <strong>{album.title}</strong>
            <span>
              {n ? `${i + 1} of ${n}` : ''}
              {album.eventDate ? ` · ${new Date(album.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}
            </span>
          </div>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause /> : <Play />}
          </button>
          <button type="button" onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
      </div>

      <div
        className="story-stage"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        {items === null ? (
          <p className="story-msg">Loading photos…</p>
        ) : !cur ? (
          <p className="story-msg">This album has no photos yet.</p>
        ) : isVideo ? (
          <iframe
            key={cur.id}
            title={cur.title || album.title}
            src={`https://www.youtube-nocookie.com/embed/${cur.youtubeId}?rel=0`}
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <img key={cur.id} src={cur.file!.url} alt={cur.caption || cur.title || album.title} />
        )}
        {n > 1 && (
          <>
            <button type="button" className="story-nav prev" onClick={() => go(-1)} aria-label="Previous photo">
              <ChevronLeft />
            </button>
            <button type="button" className="story-nav next" onClick={() => go(1)} aria-label="Next photo">
              <ChevronRight />
            </button>
          </>
        )}
        {cur && (cur.caption || cur.title) && <p className="story-caption">{cur.caption || cur.title}</p>}
      </div>

      {n > 1 && (
        <div className="story-strip">
          {shown.map((x, k) => (
            <button key={x.id} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}>
              {x.file ? <img src={x.file.thumbUrl} alt="" loading="lazy" /> : <Play />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** "Fresh from campus": albums the school added in the admin console. Renders nothing if there are none. */
export function LiveAlbums() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [open, setOpen] = useState<Album | null>(null);
  useEffect(() => {
    siteApi.albums({ limit: 12 }).then((r) => setAlbums(r.items)).catch(() => setAlbums([]));
  }, []);
  if (!albums.length) return null;
  return (
    <section style={{ marginBottom: 40 }}>
      <div className="section-head">
        <div>
          <span className="eyebrow">Fresh from campus</span>
          <h2>Latest albums</h2>
        </div>
      </div>
      <div className="live-albums">
        {albums.map((a) => (
          <button key={a.id} type="button" className="live-album" onClick={() => setOpen(a)}>
            {a.cover ? <img src={a.cover.mediumUrl} alt="" loading="lazy" /> : <span className="live-album-ph" />}
            <span className="live-album-ring" />
            <span className="live-album-body">
              <strong>{a.title}</strong>
              <span>
                <Images size={14} /> {a.mediaCount} · {a.year}
              </span>
            </span>
          </button>
        ))}
      </div>
      {open && <Viewer album={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
