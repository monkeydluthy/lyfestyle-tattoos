import { useCallback, useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { FEATURED_SIZES, thumbSrcSet } from '../lib/thumbs';

const TILE_WIDTH = 360;
const TILE_HEIGHT = 480;
const EAGER_COUNT = 4;

function FeaturedStrip({ pieces }) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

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

  function scrollByTile(direction) {
    const node = trackRef.current;
    if (!node) return;
    const tile = node.querySelector('.work-tile');
    const styles = getComputedStyle(node);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
    const delta = tile ? tile.getBoundingClientRect().width + gap : node.clientWidth * 0.8;
    node.scrollBy({ left: direction * delta, behavior: 'smooth' });
  }

  if (!pieces.length) return null;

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
        {pieces.slice(0, 8).map((piece, index) =>
          piece?.thumb_url ? (
            <div className="work-tile" key={piece.id || index}>
              <img
                src={piece.thumb_url}
                srcSet={thumbSrcSet(piece.thumb_url)}
                sizes={FEATURED_SIZES}
                alt={piece.alt_text || piece.title || 'Tattoo'}
                width={TILE_WIDTH}
                height={TILE_HEIGHT}
                fetchPriority={index === 0 ? 'high' : undefined}
                loading={index < EAGER_COUNT ? 'eager' : 'lazy'}
              />
            </div>
          ) : null
        )}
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
    </section>
  );
}

export default FeaturedStrip;
