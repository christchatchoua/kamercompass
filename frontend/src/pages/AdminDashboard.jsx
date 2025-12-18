import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('listings');
  const [pendingListings, setPendingListings] = useState([]);
  const [allListings, setAllListings] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      navigate('/');
      return;
    }
    fetchData();
  }, [isAuthenticated, isAdmin, navigate, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'listings') {
        const [pendingRes, allRes] = await Promise.all([
          api.get('/admin/listings/pending'),
          api.get('/admin/listings')
        ]);
        setPendingListings(pendingRes.data?.data || pendingRes.data || []);
        setAllListings(allRes.data?.data || allRes.data || []);
      } else if (activeTab === 'reviews') {
        const response = await api.get('/admin/reviews/pending');
        setPendingReviews(response.data?.data || response.data || []);
      } else if (activeTab === 'users') {
        const response = await api.get('/admin/users');
        setUsers(response.data?.data || response.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveListing = async (id) => {
    try {
      await api.put(`/admin/listings/${id}/approve`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to approve listing');
    }
  };

  const handleSuspendListing = async (id) => {
    if (!window.confirm('Are you sure you want to suspend this listing?')) {
      return;
    }
    try {
      await api.put(`/admin/listings/${id}/suspend`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to suspend listing');
    }
  };

  const handleApproveReview = async (id) => {
    try {
      await api.put(`/admin/reviews/${id}/approve`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to approve review');
    }
  };

  const handleSuspendReview = async (id) => {
    if (!window.confirm('Are you sure you want to suspend this review?')) {
      return;
    }
    try {
      await api.put(`/admin/reviews/${id}/suspend`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to suspend review');
    }
  };

  const handleSuspendUser = async (id) => {
    if (!window.confirm('Are you sure you want to suspend this user?')) {
      return;
    }
    try {
      await api.put(`/admin/users/${id}/suspend`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to suspend user');
    }
  };

  const handleUnsuspendUser = async (id) => {
    try {
      await api.put(`/admin/users/${id}/unsuspend`);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to unsuspend user');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && pendingListings.length === 0) {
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
    <div className="page admin-dashboard-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage listings, reviews, and users</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="admin-tabs">
          <button
            className={`admin-tab ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
          >
            Listings ({pendingListings.length} pending)
          </button>
          <button
            className={`admin-tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({pendingReviews.length} pending)
          </button>
          <button
            className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </button>
        </div>

        <div className="admin-content">
          {activeTab === 'listings' && (
            <div className="admin-section">
              <h2 className="admin-section-title">Pending Listings</h2>
              {pendingListings.length === 0 ? (
                <div className="empty-state">
                  <p>No pending listings</p>
                </div>
              ) : (
                <div className="admin-list">
                  {pendingListings.map((listing) => (
                    <div key={listing._id} className="admin-card">
                      <div className="admin-card-content">
                        <div>
                          <h3>
                            <Link to={`/listings/${listing._id}`}>
                              {listing.title}
                            </Link>
                          </h3>
                          <p className="admin-card-meta">
                            {listing.type} • {listing.neighborhood} • {formatDate(listing.createdAt)}
                          </p>
                          <p className="admin-card-owner">
                            Owner: {listing.owner.name} ({listing.owner.email})
                          </p>
                          <p className="admin-card-description">
                            {listing.description.substring(0, 200)}...
                          </p>
                        </div>
                        <div className="admin-card-actions">
                          <button
                            onClick={() => handleApproveListing(listing._id)}
                            className="btn btn-primary btn-sm"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleSuspendListing(listing._id)}
                            className="btn btn-danger btn-sm"
                          >
                            Suspend
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <h2 className="admin-section-title" style={{ marginTop: '3rem' }}>
                All Listings ({allListings.length})
              </h2>
              {allListings.length === 0 ? (
                <div className="empty-state">
                  <p>No listings</p>
                </div>
              ) : (
                <div className="admin-list">
                  {allListings.map((listing) => (
                    <div key={listing._id} className="admin-card">
                      <div className="admin-card-content">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <h3>
                              <Link to={`/listings/${listing._id}`}>
                                {listing.title}
                              </Link>
                            </h3>
                            <span className={`status-badge status-${listing.status}`}>
                              {listing.status}
                            </span>
                          </div>
                          <p className="admin-card-meta">
                            {listing.type} • {listing.neighborhood} • {formatDate(listing.createdAt)}
                          </p>
                        </div>
                        <div className="admin-card-actions">
                          {listing.status === 'approved' ? (
                            <button
                              onClick={() => handleSuspendListing(listing._id)}
                              className="btn btn-danger btn-sm"
                            >
                              Suspend
                            </button>
                          ) : listing.status === 'suspended' ? (
                            <button
                              onClick={() => handleApproveListing(listing._id)}
                              className="btn btn-primary btn-sm"
                            >
                              Approve
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => handleApproveListing(listing._id)}
                                className="btn btn-primary btn-sm"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleSuspendListing(listing._id)}
                                className="btn btn-danger btn-sm"
                              >
                                Suspend
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="admin-section">
              <h2 className="admin-section-title">Pending Reviews</h2>
              {pendingReviews.length === 0 ? (
                <div className="empty-state">
                  <p>No pending reviews</p>
                </div>
              ) : (
                <div className="admin-list">
                  {pendingReviews.map((review) => (
                    <div key={review._id} className="admin-card">
                      <div className="admin-card-content">
                        <div>
                          <h3>
                            Review for: <Link to={`/listings/${review.listing._id}`}>
                              {review.listing.title}
                            </Link>
                          </h3>
                          <p className="admin-card-meta">
                            By: {review.user.name} ({review.user.email}) • {formatDate(review.createdAt)}
                          </p>
                          <div className="review-rating">
                            {'⭐'.repeat(review.rating)}
                          </div>
                          <p className="admin-card-description">{review.comment}</p>
                        </div>
                        <div className="admin-card-actions">
                          <button
                            onClick={() => handleApproveReview(review._id)}
                            className="btn btn-primary btn-sm"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleSuspendReview(review._id)}
                            className="btn btn-danger btn-sm"
                          >
                            Suspend
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="admin-section">
              <h2 className="admin-section-title">All Users ({users.length})</h2>
              {users.length === 0 ? (
                <div className="empty-state">
                  <p>No users</p>
                </div>
              ) : (
                <div className="admin-list">
                  {users.map((user) => (
                    <div key={user.id} className="admin-card">
                      <div className="admin-card-content">
                        <div>
                          <h3>
                            {user.name}
                            {user.isSuspended && (
                              <span className="status-badge status-suspended" style={{ marginLeft: '1rem' }}>
                                Suspended
                              </span>
                            )}
                          </h3>
                          <p className="admin-card-meta">
                            {user.email} • Role: {user.role} • Joined: {formatDate(user.createdAt)}
                          </p>
                          {user.phone && (
                            <p className="admin-card-meta">Phone: {user.phone}</p>
                          )}
                        </div>
                        <div className="admin-card-actions">
                          {user.isSuspended ? (
                            <button
                              onClick={() => handleUnsuspendUser(user.id)}
                              className="btn btn-primary btn-sm"
                            >
                              Unsuspend
                            </button>
                          ) : (
                            <button
                              onClick={() => handleSuspendUser(user.id)}
                              className="btn btn-danger btn-sm"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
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

export default AdminDashboard;

