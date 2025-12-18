import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import ListingCard from '../components/listings/ListingCard';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState('listings');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [isAuthenticated, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [listingsRes, favoritesRes] = await Promise.all([
        api.get('/listings/my/listings'),
        api.get('/favorites')
      ]);
      setListings(listingsRes.data?.data || listingsRes.data || []);
      setFavorites(favoritesRes.data?.data || favoritesRes.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) {
      return;
    }

    try {
      await api.delete(`/listings/${id}`);
      setListings(listings.filter(listing => listing._id !== id));
    } catch (error) {
      alert(error.message || 'Failed to delete listing');
    }
  };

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

  return (
    <div className="page dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Welcome back, {user?.name}</p>
          </div>
          <Link to="/listings/create" className="btn btn-primary">
            + Add New Listing
          </Link>
        </div>

        <div className="dashboard-tabs">
          <button
            className={`dashboard-tab ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
          >
            My Listings ({listings.length})
          </button>
          <button
            className={`dashboard-tab ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            Favorites ({favorites.length})
          </button>
        </div>

        <div className="dashboard-content">
          {activeTab === 'listings' && (
            <div className="dashboard-listings">
              {listings.length === 0 ? (
                <div className="empty-state">
                  <p>You haven't created any listings yet.</p>
                  <Link to="/listings/create" className="btn btn-primary">
                    Create Your First Listing
                  </Link>
                </div>
              ) : (
                <div className="listings-grid">
                  {listings.map((listing) => (
                    <div key={listing._id} className="dashboard-listing-card">
                      <ListingCard listing={listing} />
                      <div className="listing-actions">
                        <Link
                          to={`/listings/edit/${listing._id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/listings/${listing._id}`}
                          className="btn btn-outline btn-sm"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDeleteListing(listing._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="listing-status">
                        <span className={`status-badge status-${listing.status}`}>
                          {listing.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'favorites' && (
            <div className="dashboard-favorites">
              {favorites.length === 0 ? (
                <div className="empty-state">
                  <p>You haven't favorited any listings yet.</p>
                  <Link to="/listings" className="btn btn-primary">
                    Explore Listings
                  </Link>
                </div>
              ) : (
                <div className="listings-grid">
                  {favorites.map((favorite) => (
                    <ListingCard
                      key={favorite._id}
                      listing={favorite.listing}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

