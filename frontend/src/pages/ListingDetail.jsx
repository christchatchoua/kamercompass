import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ReviewForm from '../components/reviews/ReviewForm';
import ReviewList from '../components/reviews/ReviewList';
import './ListingDetail.css';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const ListingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchListing();
    if (isAuthenticated) {
      checkFavorite();
    }
  }, [id, isAuthenticated]);

  const fetchListing = async () => {
    try {
      const [listingRes, reviewsRes] = await Promise.all([
        api.get(`/listings/${id}`),
        api.get(`/reviews/listing/${id}`)
      ]);
      setListing(listingRes.data?.data || listingRes.data);
      setReviews(reviewsRes.data?.data || reviewsRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load listing');
    } finally {
      setLoading(false);
    }
  };

  const checkFavorite = async () => {
    try {
      const response = await api.get(`/favorites/check/${id}`);
      setIsFavorited(response.isFavorited);
    } catch (error) {
      console.error('Error checking favorite:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      if (isFavorited) {
        await api.delete(`/favorites/${id}`);
        setIsFavorited(false);
      } else {
        await api.post('/favorites', { listingId: id });
        setIsFavorited(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleReviewSubmit = () => {
    fetchListing(); // Refresh reviews
  };

  const formatPrice = (price) => {
    if (!price) return null;
    return new Intl.NumberFormat('fr-CM', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(price);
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

  const isOwner = listing && user && listing.owner._id === user.id;

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="page">
        <div className="container">
          <div className="alert alert-error">
            {error || 'Listing not found'}
          </div>
          <Link to="/listings" className="btn btn-primary">
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page listing-detail-page">
      <div className="container">
        {/* Header Actions */}
        <div className="listing-detail-header">
          <Link to="/listings" className="btn btn-outline btn-sm">
            ← Back
          </Link>
          {isAuthenticated && (
            <div className="listing-actions">
              {isOwner && (
                <Link to={`/listings/edit/${listing._id}`} className="btn btn-secondary btn-sm">
                  Edit Listing
                </Link>
              )}
              <button
                onClick={toggleFavorite}
                className={`btn btn-sm ${isFavorited ? 'btn-danger' : 'btn-outline'}`}
              >
                {isFavorited ? '❤️ Favorited' : '🤍 Favorite'}
              </button>
            </div>
          )}
        </div>

        {/* Image Gallery */}
        {listing.images && listing.images.length > 0 && (
          <div className="listing-image-gallery">
            <div className="listing-main-image">
              <img
                src={`http://localhost:5000${listing.images[0]}`}
                alt={listing.title}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/800x400?text=No+Image';
                }}
              />
            </div>
            {listing.images.length > 1 && (
              <div className="listing-thumbnails">
                {listing.images.slice(1, 5).map((image, index) => (
                  <img
                    key={index}
                    src={`http://localhost:5000${image}`}
                    alt={`${listing.title} ${index + 2}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="listing-detail-content">
          <div className="listing-main-info">
            <div className="listing-title-section">
              <div className="listing-type-badge">{getTypeLabel(listing.type)}</div>
              <h1 className="listing-detail-title">{listing.title}</h1>
              <p className="listing-location">
                📍 {listing.address}, {listing.neighborhood}, {listing.city}
              </p>
            </div>

            {/* Rating */}
            {listing.averageRating > 0 && (
              <div className="listing-rating-section">
                <div className="listing-rating-display">
                  <div className="listing-rating-stars">
                    {renderStars(Math.round(listing.averageRating))}
                  </div>
                  <div className="listing-rating-text">
                    <strong>{listing.averageRating.toFixed(1)}</strong>
                    <span>({listing.reviewCount} review{listing.reviewCount !== 1 ? 's' : ''})</span>
                  </div>
                </div>
              </div>
            )}

            {/* Price */}
            {listing.price_per_day && (
              <div className="listing-price-section">
                <span className="listing-price">{formatPrice(listing.price_per_day)}</span>
                <span className="listing-price-label">per day</span>
              </div>
            )}

            {/* Description */}
            <div className="listing-description-section">
              <h2>About</h2>
              <p>{listing.description}</p>
            </div>

            {/* Amenities */}
            {listing.amenities && Array.isArray(listing.amenities) && listing.amenities.length > 0 && (
              <div className="listing-amenities-section">
                <h2>Amenities</h2>
                <div className="amenities-list">
                  {listing.amenities.map((amenity, index) => (
                    <span key={index} className="amenity-tag">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Info */}
            <div className="listing-contact-section">
              <h2>Contact</h2>
              <div className="contact-buttons">
                <a
                  href={`tel:${listing.contact_phone}`}
                  className="btn btn-primary"
                >
                  📞 Call
                </a>
                {listing.contact_whatsapp && (
                  <a
                    href={`https://wa.me/${listing.contact_whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    💬 WhatsApp
                  </a>
                )}
              </div>
            </div>

            {/* Map */}
            <div className="listing-map-section">
              <h2>Location</h2>
              <div className="listing-map">
                <MapContainer
                  center={[listing.latitude, listing.longitude]}
                  zoom={13}
                  style={{ height: '400px', width: '100%', borderRadius: '0.5rem' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <Marker position={[listing.latitude, listing.longitude]}>
                    <Popup>{listing.title}</Popup>
                  </Marker>
                </MapContainer>
              </div>
              <a
                href={`https://www.openstreetmap.org/?mlat=${listing.latitude}&mlon=${listing.longitude}&zoom=15`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ marginTop: '1rem' }}
              >
                Open in Maps →
              </a>
            </div>

            {/* Reviews */}
            <div className="listing-reviews-section">
              <h2>Reviews ({listing.reviewCount})</h2>
              {isAuthenticated && !isOwner && (
                <ReviewForm listingId={id} onSubmit={handleReviewSubmit} />
              )}
              <ReviewList reviews={reviews} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;

