import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './ReviewForm.css';

const ReviewForm = ({ listingId, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingReview, setExistingReview] = useState(null);

  useEffect(() => {
    checkExistingReview();
  }, [listingId]);

  const checkExistingReview = async () => {
    try {
      const response = await api.get(`/reviews/listing/${listingId}/my`);
      if (response.data) {
        setExistingReview(response.data);
        setRating(response.data.rating);
        setComment(response.data.comment || '');
      }
    } catch (error) {
      console.error('Error checking review:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    setLoading(true);

    try {
      if (existingReview) {
        await api.put(`/reviews/${existingReview._id}`, { rating, comment });
      } else {
        await api.post('/reviews', { listing: listingId, rating, comment });
      }
      onSubmit();
      if (!existingReview) {
        setComment('');
        setRating(0);
        checkExistingReview();
      }
    } catch (error) {
      setError(error.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="review-form-container">
      <h3>{existingReview ? 'Edit Your Review' : 'Write a Review'}</h3>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="review-form">
        <div className="rating-input">
          <label className="form-label">Rating</label>
          <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="star-button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                <span style={{ 
                  fontSize: '2rem',
                  color: star <= (hoverRating || rating) ? '#fbbf24' : '#d1d5db'
                }}>
                  ⭐
                </span>
              </button>
            ))}
          </div>
          {(hoverRating || rating) > 0 && (
            <span className="rating-text">
              {(hoverRating || rating)} out of 5 stars
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="comment" className="form-label">
            Your Review (Optional)
          </label>
          <textarea
            id="comment"
            className="form-textarea"
            rows="4"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience..."
            maxLength={1000}
          />
          <span className="char-count">{comment.length}/1000</span>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : existingReview ? 'Update Review' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;

