import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { workImageUrl } from '../lib/works';
import { GRID_SIZES, thumbSrcSet } from '../lib/thumbs';
import './work.css';

const Lightbox = lazy(() => import('./Lightbox'));

const PAGE_SIZE = 24;
const TILE_WIDTH = 360;
const TILE_HEIGHT = 480;
const FIRST_ROW = 4;

function WorkGallery({
  works,
  excludeFeaturedWhenUnfiltered = false,
  headingHidden = false,
  eagerCount = FIRST_ROW,
  priorityFirst = false,
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openIndex, setOpenIndex] = useState(null);
  const triggerRef = useRef(null);

  const filtered = useMemo(
    () =>
      excludeFeaturedWhenUnfiltered
        ? works.filter((work) => !work.is_featured)
        : works,
    [works, excludeFeaturedWhenUnfiltered]
  );

  const shown = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const items = useMemo(
    () =>
      shown.map((work) => {
        const thumbSrc = workImageUrl(work.thumb_path);
        return {
          id: work.id,
          title: work.title || '',
          alt: work.alt_text || work.title || 'Tattoo',
          thumbSrc,
          imageSrc: workImageUrl(work.image_path) || thumbSrc,
        };
      }),
    [shown]
  );

  useEffect(() => {
    const idle =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback
        : (fn) => window.setTimeout(fn, 2000);
    const cancel =
      typeof window.cancelIdleCallback === 'function'
        ? window.cancelIdleCallback
        : window.clearTimeout;
    const id = idle(() => {
      import('./Lightbox');
    });
    return () => cancel(id);
  }, []);

  function openAt(index, button) {
    triggerRef.current = button;
    setOpenIndex(index);
  }

  const closeDialog = useCallback(() => {
    setOpenIndex(null);
    triggerRef.current?.focus();
  }, []);

  const step = useCallback((direction) => {
    setOpenIndex((current) => {
      if (!items.length) return current;
      const start = current == null ? 0 : current;
      return (start + direction + items.length) % items.length;
    });
  }, [items.length]);

  return (
    <section className="work-gallery">
      <h2 className={headingHidden ? 'visually-hidden' : undefined}>The work</h2>

      {filtered.length === 0 ? (
        <p className="work-empty">No pieces to show yet.</p>
      ) : (
        <>
          <div className="work-grid">
            {shown.map((work, index) => {
              const src = workImageUrl(work.thumb_path);
              return (
                <button
                  key={work.id}
                  type="button"
                  className="work-tile"
                  onClick={(event) => openAt(index, event.currentTarget)}
                >
                  <img
                    src={src}
                    srcSet={thumbSrcSet(src)}
                    sizes={GRID_SIZES}
                    alt={work.alt_text || work.title || 'Tattoo'}
                    width={TILE_WIDTH}
                    height={TILE_HEIGHT}
                    fetchPriority={index === 0 && priorityFirst ? 'high' : undefined}
                    loading={index < eagerCount ? 'eager' : 'lazy'}
                  />
                </button>
              );
            })}
          </div>
          {shown.length < filtered.length ? (
            <button
              type="button"
              className="work-more"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Load more
            </button>
          ) : null}
        </>
      )}

      {openIndex != null && items[openIndex] ? (
        <Suspense fallback={null}>
          <Lightbox items={items} index={openIndex} onClose={closeDialog} onStep={step} />
        </Suspense>
      ) : null}
    </section>
  );
}

export default WorkGallery;
