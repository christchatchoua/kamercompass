import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './CreateListing.css';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Component to handle map clicks
function MapClickHandler({ setLocation }) {
  useMapEvents({
    click(e) {
      setLocation({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng
      });
    }
  });
  return null;
}

// Common amenities for listings
const COMMON_AMENITIES = [
  'WiFi',
  'Air Conditioning',
  'Heating',
  'Kitchen',
  'Parking',
  'Pool',
  'Gym',
  'TV',
  'Washing Machine',
  'Dryer',
  'Microwave',
  'Refrigerator',
  'Dishwasher',
  'Balcony',
  'Garden',
  'Security',
  'Elevator',
  'Pet Friendly',
  'Smoking Allowed',
  'Wheelchair Accessible'
];

const CreateListing = () => {
  const { isAuthenticated, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    type: '',
    description: '',
    neighborhood: '',
    address: '',
    latitude: 4.0511,
    longitude: 9.7679,
    price_per_day: '',
    amenities: [],
    contact_phone: '',
    contact_whatsapp: ''
  });
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      // Handle amenities checkboxes
      if (name === 'amenities') {
        setFormData({
          ...formData,
          amenities: checked
            ? [...formData.amenities, value]
            : formData.amenities.filter(a => a !== value)
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 10) {
      setError('Maximum 10 images allowed');
      return;
    }
    setImages([...images, ...files]);
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const setLocation = ({ latitude, longitude }) => {
    setFormData({
      ...formData,
      latitude,
      longitude
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      
      // Add form fields
      Object.keys(formData).forEach(key => {
        if (key !== 'amenities' && formData[key] !== '') {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Handle amenities array - ensure it's an array
      const amenitiesArray = Array.isArray(formData.amenities) ? formData.amenities : [];
      if (amenitiesArray.length > 0) {
        amenitiesArray.forEach(amenity => {
          formDataToSend.append('amenities', amenity);
        });
      }

      // Add images
      images.forEach(image => {
        formDataToSend.append('images', image);
      });

      // Don't set Content-Type header - browser needs to set it with boundary for FormData
      const response = await api.post('/listings', formDataToSend);

      // API returns { success: true, data: listing }
      const listingId = response.data?._id || response._id;
      
      // Refresh user to get updated role (user becomes host after creating listing)
      await refreshUser();
      
      if (listingId) {
        navigate(`/listings/${listingId}`);
      } else {
        setError('Listing created but unable to navigate. Please refresh the page.');
      }
    } catch (err) {
      // Handle validation errors
      if (err.errors && Array.isArray(err.errors)) {
        const errorMessages = err.errors.map(e => e.msg || e.message).join(', ');
        setError(errorMessages);
      } else {
        setError(err.message || 'Failed to create listing');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page create-listing-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Create New Listing</h1>
          <p className="page-subtitle">Share your place with the community</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="listing-form">
          <div className="form-section">
            <h2 className="form-section-title">Basic Information</h2>
            
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                className="form-input"
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="e.g., Cozy Apartment in Bonanjo"
              />
            </div>

            <div className="form-group">
              <label htmlFor="type" className="form-label">
                Type *
              </label>
              <select
                id="type"
                name="type"
                className="form-select"
                value={formData.type}
                onChange={handleChange}
                required
              >
                <option value="">Select a type</option>
                <option value="hotel">🏨 Hotel</option>
                <option value="apartment">🏢 Apartment</option>
                <option value="house">🏠 House</option>
                <option value="room">🛏️ Room</option>
                <option value="restaurant">🍽️ Restaurant</option>
                <option value="place">📍 Place</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="description" className="form-label">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                className="form-textarea"
                rows="6"
                value={formData.description}
                onChange={handleChange}
                required
                maxLength={2000}
                placeholder="Describe your listing in detail..."
              />
              <span className="char-count">{formData.description.length}/2000</span>
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Location</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="neighborhood" className="form-label">
                  Neighborhood *
                </label>
                <input
                  type="text"
                  id="neighborhood"
                  name="neighborhood"
                  className="form-input"
                  value={formData.neighborhood}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Bonanjo, Akwa, Wouri"
                />
              </div>

              <div className="form-group">
                <label htmlFor="address" className="form-label">
                  Address *
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  className="form-input"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Street address"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Location on Map *
              </label>
              <p className="form-hint">Click on the map to set the location</p>
              <div className="map-container">
                <MapContainer
                  center={[formData.latitude, formData.longitude]}
                  zoom={13}
                  style={{ height: '400px', width: '100%', borderRadius: '0.5rem' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <Marker position={[formData.latitude, formData.longitude]}>
                  </Marker>
                  <MapClickHandler setLocation={setLocation} />
                </MapContainer>
              </div>
              <div className="form-row" style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="latitude" className="form-label">Latitude</label>
                  <input
                    type="number"
                    id="latitude"
                    name="latitude"
                    className="form-input"
                    value={formData.latitude}
                    onChange={handleChange}
                    required
                    step="any"
                    min="-90"
                    max="90"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="longitude" className="form-label">Longitude</label>
                  <input
                    type="number"
                    id="longitude"
                    name="longitude"
                    className="form-input"
                    value={formData.longitude}
                    onChange={handleChange}
                    required
                    step="any"
                    min="-180"
                    max="180"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Pricing & Details</h2>
            
            <div className="form-group">
              <label htmlFor="price_per_day" className="form-label">
                Price per Day (FCFA)
              </label>
              <input
                type="number"
                id="price_per_day"
                name="price_per_day"
                className="form-input"
                value={formData.price_per_day}
                onChange={handleChange}
                min="0"
                placeholder="e.g., 15000"
              />
              <span className="form-hint">Leave empty for restaurants and places</span>
            </div>

            <div className="form-group">
              <label className="form-label">
                Amenities
              </label>
              <div className="amenities-checkboxes">
                {COMMON_AMENITIES.map(amenity => (
                  <label key={amenity} className="checkbox-label">
                    <input
                      type="checkbox"
                      name="amenities"
                      value={amenity}
                      checked={Array.isArray(formData.amenities) && formData.amenities.includes(amenity)}
                      onChange={handleChange}
                    />
                    <span>{amenity}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Images</h2>
            
            <div className="form-group">
              <label htmlFor="images" className="form-label">
                Upload Images (up to 10)
              </label>
              <input
                type="file"
                id="images"
                name="images"
                className="form-input"
                onChange={handleImageChange}
                accept="image/*"
                multiple
              />
              <span className="form-hint">Select multiple images at once</span>
            </div>

            {images.length > 0 && (
              <div className="image-preview-grid">
                {images.map((image, index) => (
                  <div key={index} className="image-preview-item">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Preview ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="image-remove-btn"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-section">
            <h2 className="form-section-title">Contact Information</h2>
            
            <div className="form-group">
              <label htmlFor="contact_phone" className="form-label">
                Contact Phone *
              </label>
              <input
                type="tel"
                id="contact_phone"
                name="contact_phone"
                className="form-input"
                value={formData.contact_phone}
                onChange={handleChange}
                required
                placeholder="+237 6XX XXX XXX"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact_whatsapp" className="form-label">
                WhatsApp (Optional)
              </label>
              <input
                type="tel"
                id="contact_whatsapp"
                name="contact_whatsapp"
                className="form-input"
                value={formData.contact_whatsapp}
                onChange={handleChange}
                placeholder="+237 6XX XXX XXX"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateListing;

