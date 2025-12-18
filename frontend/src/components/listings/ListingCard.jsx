import { Link } from 'react-router-dom';
import './ListingCard.css';

const ListingCard = ({ listing }) => {
  const formatPrice = (price) => {
    if (!price) return 'Contact for price';
    return new Intl.NumberFormat('fr-CM', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(price);
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i}>⭐</span>);
    }

    if (hasHalfStar) {
      stars.push(<span key="half">✨</span>);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star-empty">☆</span>);
    }

    return stars;
  };

  const getTypeLabel = (type) => {
    const types = {
      hotel: '🏨 Hotel',
      apartment: '🏢 Apartment',
      house: '🏠 House',
      room: '🛏️ Room',
      restaurant: '🍽️ Restaurant',
      place: '📍 Place'
    };
    return types[type] || type;
  };

  return (
    <Link to={`/listings/${listing._id}`} className="listing-card">
      <div className="listing-card-image">
        {listing.images && listing.images.length > 0 ? (
          <img
            src={`http://localhost:5000${listing.images[0]}`}
            alt={listing.title}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x250?text=No+Image';
            }}
          />
        ) : (
          <div className="listing-card-placeholder">
            <span>📷</span>
            <p>No Image</p>
          </div>
        )}
        <div className="listing-card-type">{getTypeLabel(listing.type)}</div>
      </div>

      <div className="listing-card-content">
        <h3 className="listing-card-title">{listing.title}</h3>
        <p className="listing-card-location">
          📍 {listing.neighborhood}, {listing.city}
        </p>

        {listing.averageRating > 0 && (
          <div className="listing-card-rating">
            <div className="listing-card-stars">
              {renderStars(listing.averageRating)}
            </div>
            <span className="listing-card-rating-text">
              {listing.averageRating.toFixed(1)} ({listing.reviewCount} review{listing.reviewCount !== 1 ? 's' : ''})
            </span>
          </div>
        )}

        {listing.price_per_day && (
          <div className="listing-card-price">
            {formatPrice(listing.price_per_day)}/day
          </div>
        )}

        <p className="listing-card-description">
          {listing.description.length > 100
            ? `${listing.description.substring(0, 100)}...`
            : listing.description}
        </p>
      </div>
    </Link>
  );
};

export default ListingCard;

