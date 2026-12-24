import { REVIEWS } from '../lib/reviews';

function Stars({ rating }) {
  const count = Number(rating);
  if (!Number.isFinite(count) || count <= 0) return null;
  const label = `${count} out of 5 stars`;
  return (
    <p className="review-stars" aria-label={label}>
      <span aria-hidden="true">{'★'.repeat(count)}</span>
    </p>
  );
}

function ClientReviews() {
  if (!Array.isArray(REVIEWS) || REVIEWS.length === 0) return null;

  return (
    <section className="client-reviews" id="reviews" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading">Client reviews</h2>
      <div className="reviews-track">
        {REVIEWS.map((review) => (
          <article className="review-card" key={review.name}>
            <Stars rating={review.rating} />
            <p className="review-name">{review.name}</p>
            {review.text ? <p className="review-text">{review.text}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export default ClientReviews;
