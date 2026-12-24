import { CLYDE_PHOTO, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/siteConfig';

const ABOUT_BODY = [
  'We tattoo in a private studio in Brandon, FL, and we take appointments from across Tampa Bay. We draw custom pieces, including anime and pop culture.',
  'With 5 years of experience and a passion for creating unique pieces, Clyde specializes in various styles from traditional to contemporary, anime-inspired to realism. Each tattoo is crafted with precision and dedication to bring your vision to life.',
];

function AboutPhoto({ photo }) {
  return (
    <div className="about-clyde-photo">
      <picture>
        <source type="image/webp" srcSet={photo.webpSrcSet} sizes={photo.sizes} />
        <source type="image/jpeg" srcSet={photo.jpegSrcSet} sizes={photo.sizes} />
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
        />
      </picture>
    </div>
  );
}

function AboutClyde() {
  const photo = CLYDE_PHOTO;

  return (
    <section className="about-clyde" id="about" aria-labelledby="about-heading">
      <h2 id="about-heading">About Clyde</h2>
      <div className={`about-clyde-card${photo ? ' has-photo' : ''}`}>
        {photo ? <AboutPhoto photo={photo} /> : null}
        <div className="about-clyde-copy">
          <p className="about-clyde-name">Clyde Wint</p>
          <a
            className="about-clyde-handle"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener"
          >
            {INSTAGRAM_HANDLE}
          </a>
          {ABOUT_BODY.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
          <a className="hero-primary" href="#start">
            Start Your Tattoo
          </a>
        </div>
      </div>
    </section>
  );
}

export default AboutClyde;
