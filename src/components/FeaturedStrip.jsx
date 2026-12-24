import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { FEATURED_SIZES, thumbSrcSet } from '../lib/thumbs';

const Lightbox = lazy(() => import('./Lightbox'));

const TILE_WIDTH = 360;
const TILE_HEIGHT = 480;
const TAP_SLOP = 10;

function FeaturedStrip({ pieces }) {
  const trackRef = useRef(null);
  const pointer = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [openIndex, setOpenIndex] = useState(null);

  const items = useMemo(
    () =>
      pieces.slice(0, 8).flatMap((piece) =>
        piece?.thumb_url
          ? [
              {
                id: piece.id,
                title: piece.title || '',
                alt: piece.alt_text || piece.title || 'Tattoo',
                thumbSrc: piece.thumb_url,
                imageSrc: piece.image_url || piece.thumb_url,
              },
            ]
          : []
      ),
    [pieces]
  );

  const updateButtons = useCallback(() => {
    const node = trackRef.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    setCanPrev(node.scrollLeft > 1);
    setCanNext(max > 1 && node.scrollLeft < max - 1);
  }, []);

  useEffect(() => {
    const node = trackRef.current;
    if (!node) return undefined;
    updateButtons();
    node.addEventListener('scroll', updateButtons, { passive: true });
    const observer = new ResizeObserver(updateButtons);
    observer.observe(node);
    return () => {
      node.removeEventListener('scroll', updateButtons);
      observer.disconnect();
    };
  }, [updateButtons, pieces.length]);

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

  function scrollByTile(direction) {
    const node = trackRef.current;
    if (!node) return;
    const tile = node.querySelector('.work-tile');
    const styles = getComputedStyle(node);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
    const delta = tile ? tile.getBoundingClientRect().width + gap : node.clientWidth * 0.8;
    node.scrollBy({ left: direction * delta, behavior: 'smooth' });
  }

  function onPointerDown(event) {
    pointer.current = { x: event.clientX, y: event.clientY, dragged: false };
  }

  function onPointerMove(event) {
    const start = pointer.current;
    if (!start || start.dragged) return;
    if (
      Math.abs(event.clientX - start.x) > TAP_SLOP ||
      Math.abs(event.clientY - start.y) > TAP_SLOP
    ) {
      start.dragged = true;
    }
  }

  function openAt(index, event) {
    if (pointer.current?.dragged) {
      event.preventDefault();
      pointer.current = null;
      return;
    }
    pointer.current = null;
    setOpenIndex(index);
  }

  const closeLightbox = useCallback(() => setOpenIndex(null), []);
  const stepLightbox = useCallback((direction) => {
    setOpenIndex((current) => {
      if (current == null || !items.length) return current;
      return (current + direction + items.length) % items.length;
    });
  }, [items.length]);

  if (!items.length) return null;

  return (
    <section className="featured-strip" aria-label="Featured work">
      <button
        type="button"
        className="featured-strip-btn featured-strip-prev"
        aria-label="Previous featured tattoos"
        disabled={!canPrev}
        onClick={() => scrollByTile(-1)}
      >
        <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
      </button>
      <div className="featured-strip-track" ref={trackRef}>
        {items.map((item, index) => (
          <button
            type="button"
            className="work-tile"
            key={item.id || index}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerCancel={() => {
              pointer.current = null;
            }}
            onClick={(event) => openAt(index, event)}
          >
            <img
              src={item.thumbSrc}
              srcSet={thumbSrcSet(item.thumbSrc)}
              sizes={FEATURED_SIZES}
              alt={item.alt}
              width={TILE_WIDTH}
              height={TILE_HEIGHT}
              loading="lazy"
            />
          </button>
        ))}
      </div>
      <button
        type="button"
        className="featured-strip-btn featured-strip-next"
        aria-label="Next featured tattoos"
        disabled={!canNext}
        onClick={() => scrollByTile(1)}
      >
        <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
      </button>
      {openIndex != null ? (
        <Suspense fallback={null}>
          <Lightbox
            items={items}
            index={openIndex}
            onClose={closeLightbox}
            onStep={stepLightbox}
          />
        </Suspense>
      ) : null}
    </section>
  );
}

export default FeaturedStrip;
