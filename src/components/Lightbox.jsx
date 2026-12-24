import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './lightbox.css';

function preload(src) {
  if (!src || typeof Image === 'undefined') return;
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
}

function focusables(root) {
  return [...root.querySelectorAll('button')].filter(
    (node) => !node.disabled && node.getClientRects().length > 0
  );
}

function Lightbox({ items, index, onClose, onStep }) {
  const item = items[index] || null;
  const overlayRef = useRef(null);
  const closeRef = useRef(null);
  const touch = useRef(null);
  const restore = useRef(null);
  const onCloseRef = useRef(onClose);
  const onStepRef = useRef(onStep);
  onCloseRef.current = onClose;
  onStepRef.current = onStep;
  const labelId = useId();
  const thumbSrc = item?.thumbSrc || '';
  const imageSrc = item?.imageSrc || thumbSrc;
  const [fullSrc, setFullSrc] = useState(imageSrc === thumbSrc ? imageSrc : '');

  useEffect(() => {
    if (!item) return undefined;
    if (!imageSrc || imageSrc === thumbSrc) {
      setFullSrc(thumbSrc);
      return undefined;
    }
    setFullSrc('');
    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (!cancelled) setFullSrc(imageSrc);
    };
    img.src = imageSrc;
    return () => {
      cancelled = true;
    };
  }, [item, imageSrc, thumbSrc]);

  useEffect(() => {
    if (!item || items.length < 2) return;
    const prev = items[(index - 1 + items.length) % items.length];
    const next = items[(index + 1) % items.length];
    preload(prev?.imageSrc || prev?.thumbSrc);
    preload(next?.imageSrc || next?.thumbSrc);
  }, [index, item, items]);

  useEffect(() => {
    const body = document.body;
    const scrollY = window.scrollY;
    restore.current = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      paddingRight: body.style.paddingRight,
      scrollY,
    };
    const gutter = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    if (gutter > 0) body.style.paddingRight = `${gutter}px`;

    const previously = document.activeElement;
    const focusTimer = window.requestAnimationFrame(() => closeRef.current?.focus());

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onStepRef.current(-1);
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        onStepRef.current(1);
        return;
      }
      if (event.key !== 'Tab' || !overlayRef.current) return;
      const nodes = focusables(overlayRef.current);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', onKey);
      const saved = restore.current;
      if (saved) {
        body.style.overflow = saved.overflow;
        body.style.position = saved.position;
        body.style.top = saved.top;
        body.style.left = saved.left;
        body.style.right = saved.right;
        body.style.paddingRight = saved.paddingRight;
        window.scrollTo(0, saved.scrollY);
      }
      if (previously && typeof previously.focus === 'function') previously.focus();
    };
  }, []);

  const onBackdropClick = useCallback((event) => {
    if (event.target === overlayRef.current) onCloseRef.current();
  }, []);

  const onTouchStart = useCallback((event) => {
    const point = event.changedTouches[0];
    touch.current = { x: point.clientX, y: point.clientY };
  }, []);

  const onTouchEnd = useCallback(
    (event) => {
      const start = touch.current;
      touch.current = null;
      if (!start || items.length < 2) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - start.x;
      const dy = point.clientY - start.y;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      onStepRef.current(dx > 0 ? -1 : 1);
    },
    [items.length]
  );

  if (!item || typeof document === 'undefined') return null;

  const title = typeof item.title === 'string' ? item.title.trim() : '';
  const src = fullSrc || thumbSrc;
  const label = title || item.alt || 'Tattoo';

  return createPortal(
    <div
      ref={overlayRef}
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={title ? undefined : label}
      aria-labelledby={title ? labelId : undefined}
      onClick={onBackdropClick}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button
        ref={closeRef}
        type="button"
        className="lb-close"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>
      {items.length > 1 ? (
        <>
          <button
            type="button"
            className="lb-nav lb-prev"
            onClick={() => onStepRef.current(-1)}
            aria-label="Previous"
          >
            ←
          </button>
          <button
            type="button"
            className="lb-nav lb-next"
            onClick={() => onStepRef.current(1)}
            aria-label="Next"
          >
            →
          </button>
        </>
      ) : null}
      <div className="lb-stage" onClick={(event) => event.stopPropagation()}>
        <div className="lb-photo">
          {src ? (
            <img src={src} alt={item.alt || title || ''} decoding="async" />
          ) : null}
        </div>
        {title ? (
          <p className="lb-caption" id={labelId}>
            {title}
          </p>
        ) : null}
      </div>
    </div>,
    document.body
  );
}

export default Lightbox;
