import { lazy, Suspense, useRef, useState } from 'react';
import { workImageUrl } from '../lib/works';
import { GRID_SIZES, thumbSrcSet } from '../lib/thumbs';
import './work.css';

const WorkLightbox = lazy(() => import('./WorkLightbox'));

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

  const filtered = excludeFeaturedWhenUnfiltered
    ? works.filter((work) => !work.is_featured)
    : works;

  const shown = filtered.slice(0, visibleCount);
  const openWork = openIndex == null ? null : filtered[openIndex] || null;

  function openAt(index, button) {
    triggerRef.current = button;
    setOpenIndex(index);
  }

  function closeDialog() {
    setOpenIndex(null);
    triggerRef.current?.focus();
  }

  function step(direction) {
    if (!filtered.length) return;
    setOpenIndex((current) => {
      const start = current == null ? 0 : current;
      return (start + direction + filtered.length) % filtered.length;
    });
  }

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

      {openWork ? (
        <Suspense fallback={null}>
          <WorkLightbox work={openWork} onClose={closeDialog} onStep={step} />
        </Suspense>
      ) : null}
    </section>
  );
}

export default WorkGallery;
