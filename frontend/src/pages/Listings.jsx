import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ListingCard from '../components/listings/ListingCard';
import './Listings.css';

const Listings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    neighborhood: searchParams.get('neighborhood') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt'
  });

  useEffect(() => {
    fetchListings();
  }, [filters, page]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        ...filters
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key];
      });

      const response = await api.get('/listings', { params });
      setListings(response.data?.data || response.data || []);
      setTotal(response.data?.total || response.total || 0);

      // Update URL params
      const newParams = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) newParams.set(key, filters[key]);
      });
      setSearchParams(newParams);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  };

  const clearFilters = () => {
    const clearedFilters = {
      search: '',
      type: '',
      neighborhood: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      sortBy: 'createdAt'
    };
    setFilters(clearedFilters);
    setPage(1);
    setSearchParams({});
  };

  const totalPages = Math.ceil(total / 12);

  return (
    <div className="page listings-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Explore Listings</h1>
          <p className="page-subtitle">Discover amazing places in Douala</p>
        </div>

        {/* Filters */}
        <div className="listings-filters">
          <div className="filter-row">
            <input
              type="text"
              placeholder="Search listings..."
              className="form-input"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          <div className="filter-row">
            <select
              className="form-select"
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
            >
              <option value="">All Types</option>
              <option value="hotel">Hotel</option>
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="room">Room</option>
              <option value="restaurant">Restaurant</option>
              <option value="place">Place</option>
            </select>

            <input
              type="text"
              placeholder="Neighborhood"
              className="form-input"
              value={filters.neighborhood}
              onChange={(e) => handleFilterChange('neighborhood', e.target.value)}
            />

            <select
              className="form-select"
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            >
              <option value="createdAt">Newest</option>
              <option value="rating">Highest Rated</option>
              <option value="price">Price: Low to High</option>
              <option value="trending">Trending</option>
            </select>
          </div>

          <div className="filter-row">
            <input
              type="number"
              placeholder="Min Price (FCFA)"
              className="form-input"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            />
            <input
              type="number"
              placeholder="Max Price (FCFA)"
              className="form-input"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
            />
            <input
              type="number"
              placeholder="Min Rating"
              min="1"
              max="5"
              step="0.1"
              className="form-input"
              value={filters.minRating}
              onChange={(e) => handleFilterChange('minRating', e.target.value)}
            />
            <button onClick={clearFilters} className="btn btn-outline">
              Clear Filters
            </button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : listings.length === 0 ? (
          <div className="empty-state">
            <p>No listings found. Try adjusting your filters.</p>
          </div>
        ) : (
          <>
            <div className="results-header">
              <p>{total} listing{total !== 1 ? 's' : ''} found</p>
            </div>
            <div className="listings-grid">
              {listings.map((listing) => (
                <ListingCard key={listing._id} listing={listing} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button
                  className="btn btn-outline"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Listings;

