import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  placementGroupsFor,
  readPlacementParam,
  placementGroupKey,
} from '../lib/placementGroups';
import { slugify, styleLabel, workImageUrl } from '../lib/works';
import './work.css';

const WorkLightbox = lazy(() => import('./WorkLightbox'));

const PAGE_SIZE = 24;
const TILE_WIDTH = 360;
const TILE_HEIGHT = 480;
const FIRST_ROW = 4;

function distinctValues(works, field) {
  return [...new Set(works.map((work) => work[field]).filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b))
  );
}

function seriesParam(value) {
  return slugify(value);
}

function matchedSeries(works, param) {
  if (!param) return '';
  const found = distinctValues(works, 'series').find((value) => seriesParam(value) === param);
  return found || '';
}

function matchedStyle(works, param) {
  if (!param) return '';
  const values = distinctValues(works, 'style');
  return values.includes(param) ? param : '';
}

function WorkGallery({ works, excludeFeaturedWhenUnfiltered = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openIndex, setOpenIndex] = useState(null);
  const triggerRef = useRef(null);

  const seriesValues = useMemo(() => distinctValues(works, 'series'), [works]);
  const styleValues = useMemo(() => distinctValues(works, 'style'), [works]);
  const placementGroups = useMemo(() => placementGroupsFor(works), [works]);

  const selectedSeries = matchedSeries(works, searchParams.get('series') || '');
  const selectedStyle = matchedStyle(works, searchParams.get('style') || '');
  const selectedPlacement = readPlacementParam(searchParams.get('placement') || '');
  const placementOk = placementGroups.some((group) => group.key === selectedPlacement)
    ? selectedPlacement
    : '';
  const filterActive = Boolean(selectedSeries || selectedStyle || placementOk);

  const filtered = useMemo(
    () =>
      works.filter((work) => {
        if (excludeFeaturedWhenUnfiltered && !filterActive && work.is_featured) return false;
        if (selectedSeries && work.series !== selectedSeries) return false;
        if (selectedStyle && work.style !== selectedStyle) return false;
        if (placementOk && placementGroupKey(work.placement) !== placementOk) return false;
        return true;
      }),
    [
      works,
      excludeFeaturedWhenUnfiltered,
      filterActive,
      selectedSeries,
      selectedStyle,
      placementOk,
    ]
  );

  const shown = filtered.slice(0, visibleCount);
  const openWork = openIndex == null ? null : filtered[openIndex] || null;
  const query = searchParams.toString();

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    setOpenIndex(null);
  }, [query]);

  function setFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  }

  function clearFilters() {
    const next = new URLSearchParams(searchParams);
    next.delete('series');
    next.delete('style');
    next.delete('placement');
    next.delete('size');
    setSearchParams(next);
  }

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

  const countLabel =
    filtered.length === 1 ? 'Showing 1 piece' : `Showing ${filtered.length} pieces`;

  return (
    <section className="work-gallery">
      <h2>The work</h2>

      {seriesValues.length >= 2 ? (
        <div className="work-group">
          <p>Series</p>
          <div className="work-chips work-series-chips">
            <button
              type="button"
              className="work-chip"
              aria-pressed={!selectedSeries}
              onClick={() => setFilter('series', '')}
            >
              All
            </button>
            {seriesValues.map((value) => (
              <button
                key={value}
                type="button"
                className="work-chip"
                aria-pressed={selectedSeries === value}
                onClick={() => setFilter('series', seriesParam(value))}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {styleValues.length >= 2 || placementGroups.length >= 1 || filterActive ? (
        <div className="work-selects">
          {styleValues.length >= 2 ? (
            <label className="work-select">
              Style
              <select
                value={selectedStyle}
                onChange={(event) => setFilter('style', event.target.value)}
              >
                <option value="">All styles</option>
                {styleValues.map((value) => (
                  <option key={value} value={value}>
                    {styleLabel(value)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {placementGroups.length >= 1 ? (
            <label className="work-select">
              Placement
              <select
                value={placementOk}
                onChange={(event) => setFilter('placement', event.target.value)}
              >
                <option value="">All placements</option>
                {placementGroups.map((group) => (
                  <option key={group.key} value={group.key}>
                    {group.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <button type="button" className="work-clear" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="work-empty">
          <p>No pieces match these filters.</p>
          <button type="button" className="work-clear" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="work-count">{countLabel}</p>
          <div className="work-grid">
            {shown.map((work, index) => (
              <button
                key={work.id}
                type="button"
                className="work-tile"
                onClick={(event) => openAt(index, event.currentTarget)}
              >
                <img
                  src={workImageUrl(work.thumb_path)}
                  alt={work.alt_text || work.title || 'Tattoo'}
                  width={TILE_WIDTH}
                  height={TILE_HEIGHT}
                  loading={index < FIRST_ROW ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : undefined}
                />
              </button>
            ))}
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
