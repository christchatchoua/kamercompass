import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../utils/api';
import ListingCard from '../components/listings/ListingCard';
import './Home.css';

const Home = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedListings();
  }, []);

  const fetchFeaturedListings = async () => {
    try {
      const response = await api.get('/listings', {
        params: {
          limit: 6,
          sortBy: 'trending'
        }
      });
      setListings(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Discover Douala</h1>
          <p className="hero-subtitle">
            Your community-powered guide to the best stays, restaurants, and places in Douala, Cameroon
          </p>
          <div className="hero-actions">
            <Link to="/listings" className="btn btn-primary btn-lg">
              Explore Listings
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Join Community
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="featured-listings">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Trending Now</h2>
            <Link to="/listings" className="section-link">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : listings.length === 0 ? (
            <div className="empty-state">
              <p>No listings available yet. Be the first to add one!</p>
            </div>
          ) : (
            <div className="listings-grid">
              {listings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🏨</div>
              <h3>Hotels & Stays</h3>
              <p>Find the perfect accommodation for your stay in Douala</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🍽️</div>
              <h3>Restaurants</h3>
              <p>Discover local cuisine and dining experiences</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📍</div>
              <h3>Places to Visit</h3>
              <p>Explore interesting locations and venues</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Community Reviews</h3>
              <p>Read authentic reviews from fellow travelers</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

