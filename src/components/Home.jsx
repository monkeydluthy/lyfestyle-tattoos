import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { trackEvent } from '../utils/analytics';
import featuredSnapshot from '../generated/featured.json';
import contentSnapshot from '../generated/content.json';
import SEO from './SEO';
import Footer from './Footer';
import FeaturedStrip from './FeaturedStrip';
import AboutClyde from './AboutClyde';
import ClientReviews from './ClientReviews';
import { HowItWorks, Pricing, Policies } from './InfoBlocks';
import { GRID_SIZES, thumbSrcSet } from '../lib/thumbs';
import { REPLY_TIME } from '../lib/siteConfig';
import './work.css';

const PublishedGallery = lazy(() => import('./PublishedGallery'));
const IntakeForm = lazy(() => import('./IntakeForm'));
const SNAPSHOT = Array.isArray(featuredSnapshot?.pieces) ? featuredSnapshot.pieces : [];
const GRID_SNAPSHOT = Array.isArray(featuredSnapshot?.grid) ? featuredSnapshot.grid : [];
const CONTENT_SNAPSHOT = contentSnapshot && typeof contentSnapshot === 'object' ? contentSnapshot : {};
const TILE_WIDTH = 360;
const TILE_HEIGHT = 480;
const HERO_WIDTH = 2000;
const HERO_HEIGHT = 1120;
const HERO_SIZES = '100vw';
const HERO_SRCSET_WEBP = [
  '/resources/images/tampa-hero-640.webp 640w',
  '/resources/images/tampa-hero-1024.webp 1024w',
  '/resources/images/tampa-hero-1600.webp 1600w',
  '/resources/images/tampa-hero-2000.webp 2000w',
].join(', ');
const HERO_SRCSET_JPEG = [
  '/resources/images/tampa-hero-640.jpeg 640w',
  '/resources/images/tampa-hero-1024.jpeg 1024w',
  '/resources/images/tampa-hero-1600.jpeg 1600w',
  '/resources/images/tampa-hero-2000.jpeg 2000w',
].join(', ');

function GridSnapshot() {
  if (GRID_SNAPSHOT.length === 0) return null;
  return (
    <section className="work-gallery">
      <h2 className="visually-hidden">The work</h2>
      <div className="work-grid">
        {GRID_SNAPSHOT.map((piece, index) =>
          piece?.thumb_url ? (
            <div className="work-tile" key={piece.id || index}>
              <img
                src={piece.thumb_url}
                srcSet={thumbSrcSet(piece.thumb_url)}
                sizes={GRID_SIZES}
                alt={piece.alt_text || piece.title || 'Tattoo'}
                width={TILE_WIDTH}
                height={TILE_HEIGHT}
                loading="lazy"
              />
            </div>
          ) : null
        )}
      </div>
    </section>
  );
}

function HomeInfoStrip() {
  return (
    <div className="home-info-strip">
      <ul>
        <li>Brandon / Tampa, FL</li>
        <li>Appointment only</li>
        <li>Clyde replies {REPLY_TIME}</li>
      </ul>
    </div>
  );
}

function samePieces(left, right) {
  if (left.length !== right.length) return false;
  return left.every(
    (piece, index) =>
      piece.id === right[index]?.id &&
      piece.thumb_url === right[index]?.thumb_url &&
      piece.image_url === right[index]?.image_url &&
      piece.alt_text === right[index]?.alt_text
  );
}

function Home() {
  const [pieces, setPieces] = useState(SNAPSHOT);
  const [heroSettled, setHeroSettled] = useState(false);
  const [galleryReady, setGalleryReady] = useState(false);
  const [content, setContent] = useState(CONTENT_SNAPSHOT);
  const [formReady, setFormReady] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return window.location.hash === '#start' || params.has('ref');
  });
  const galleryRef = useRef(null);
  const startRef = useRef(null);
  const showFallback = heroSettled && pieces.length === 0;

  useEffect(() => {
    let active = true;
    import('../lib/refreshHero')
      .then((mod) => mod.loadHeroPieces())
      .then((result) => {
        if (!active) return;
        setHeroSettled(true);
        if (result.failed) return;
        setPieces((current) => (samePieces(current, result.pieces) ? current : result.pieces));
      })
      .catch(() => {
        if (active) setHeroSettled(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    import('../lib/refreshContent')
      .then((mod) => mod.loadSiteContent())
      .then((result) => {
        if (!active || result.failed) return;
        setContent((current) => ({ ...current, ...result.content }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const node = startRef.current;
    if (!node || formReady) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setFormReady(true);
      },
      { rootMargin: '800px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [formReady]);

  useEffect(() => {
    const node = galleryRef.current;
    if (!node) return undefined;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      setGalleryReady(true);
    };
    let idleId = 0;
    let timer = 0;
    let observer;
    if (GRID_SNAPSHOT.length > 0) {
      const afterLoad = () => {
        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(start, { timeout: 2500 });
        } else {
          timer = window.setTimeout(start, 2500);
        }
      };
      if (document.readyState === 'complete') afterLoad();
      else window.addEventListener('load', afterLoad, { once: true });
      return () => {
        window.removeEventListener('load', afterLoad);
        if (idleId && typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleId);
        }
        if (timer) window.clearTimeout(timer);
      };
    }
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
      },
      { rootMargin: '600px' }
    );
    observer.observe(node);
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(start, { timeout: 2000 });
    } else {
      timer = window.setTimeout(start, 200);
    }
    return () => {
      observer.disconnect();
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return (
    <div>
      <SEO
        title="Anime & Custom Tattoos in Brandon & Tampa, FL | Lyfestyle Tattoos"
        description="Custom anime and pop-culture tattoos by Clyde Wint in Brandon, FL, serving Tampa Bay. Appointment only. Send your idea and get a quote."
        path="/"
      />
      <main>
        <section className="public-hero">
          <div className="public-hero-media" aria-hidden="true">
            <picture>
              <source type="image/webp" srcSet={HERO_SRCSET_WEBP} sizes={HERO_SIZES} />
              <source type="image/jpeg" srcSet={HERO_SRCSET_JPEG} sizes={HERO_SIZES} />
              <img
                src="/resources/images/tampa-hero-1024.jpeg"
                alt=""
                width={HERO_WIDTH}
                height={HERO_HEIGHT}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className="public-hero-overlay" />
          <div className="public-hero-inner">
            <div className="public-hero-box">
              <h1>
                Custom anime and <span className="hero-nowrap">pop-culture</span> tattoos
                <br className="hero-break" /> in Brandon and Tampa.
              </h1>
              <p className="hero-sub">
                Custom tattoos by Clyde Wint in Brandon, serving Tampa. Clyde specializes
                in anime and pop-culture work, from Dragon Ball, Naruto and One Piece to
                original designs drawn from your idea. Browse the work below, then send
                your idea. Clyde replies {REPLY_TIME}.
              </p>
              <div className="hero-actions">
                <a className="hero-primary" href="#start">
                  Start Your Tattoo
                </a>
                <a className="hero-secondary" href="#work">
                  See the work
                </a>
              </div>
            </div>
            {showFallback ? (
              <p className="work-note">
                The work is loading, see our{' '}
                <a
                  href="https://ig.me/m/lyfetattooos"
                  onClick={() =>
                    trackEvent('booking_click', { destination: 'instagram_dm', location: 'home' })
                  }
                >
                  Instagram
                </a>
                .
              </p>
            ) : null}
          </div>
        </section>

        <HomeInfoStrip />

        <div id="wrapper" className="home-main">
          {showFallback ? null : <FeaturedStrip pieces={pieces} />}

          <div id="work" className="home-gallery" ref={galleryRef}>
            {galleryReady ? (
              <Suspense fallback={<GridSnapshot />}>
                <PublishedGallery excludeFeaturedWhenUnfiltered headingHidden />
              </Suspense>
            ) : (
              <GridSnapshot />
            )}
          </div>

          <AboutClyde />
          <ClientReviews />

          <HowItWorks />
          <Pricing pricing={content.pricing} />
          <div className="home-request">
            <Policies policies={content.policies} />
            <section className="intake" id="start" ref={startRef} aria-labelledby="start-heading">
              <h2 id="start-heading">Start your tattoo</h2>
              {formReady ? (
                <Suspense fallback={<p className="work-note">Loading the request form.</p>}>
                  <IntakeForm />
                </Suspense>
              ) : (
                <p className="work-note">
                  Or message Clyde on{' '}
                  <a
                    href="https://ig.me/m/lyfetattooos"
                    onClick={() =>
                      trackEvent('booking_click', { destination: 'instagram_dm', location: 'form' })
                    }
                  >
                    Instagram @lyfetattooos
                  </a>
                  .
                </p>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Home;

