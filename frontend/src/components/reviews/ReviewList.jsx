import './ReviewList.css';

const ReviewList = ({ reviews }) => {
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <span key={i} style={{ color: i < rating ? '#fbbf24' : '#d1d5db' }}>
          ⭐
        </span>
      );
    }
    return stars;
  };

  if (!reviews || reviews.length === 0) {
    return (
      <div className="empty-reviews">
        <p>No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  return (
    <div className="review-list">
      {reviews.map((review) => (
        <div key={review._id} className="review-item">
          <div className="review-header">
            <div className="review-user">
              <div className="review-avatar">
                {review.user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="review-user-info">
                <div className="review-user-name">
                  {review.user?.name || 'Anonymous'}
                </div>
                <div className="review-date">
                  {new Date(review.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>
            </div>
            <div className="review-rating">
              {renderStars(review.rating)}
            </div>
          </div>
          {review.comment && (
            <div className="review-comment">{review.comment}</div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ReviewList;

