import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Listing must have an owner'],
    index: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  type: {
    type: String,
    required: [true, 'Please provide a listing type'],
    enum: ['hotel', 'apartment', 'house', 'room', 'restaurant', 'place'],
    index: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    trim: true,
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  city: {
    type: String,
    default: 'Douala',
    index: true
  },
  neighborhood: {
    type: String,
    required: [true, 'Please provide a neighborhood'],
    trim: true,
    index: true
  },
  address: {
    type: String,
    required: [true, 'Please provide an address'],
    trim: true
  },
  latitude: {
    type: Number,
    required: [true, 'Please provide latitude'],
    min: [-90, 'Latitude must be between -90 and 90'],
    max: [90, 'Latitude must be between -90 and 90']
  },
  longitude: {
    type: Number,
    required: [true, 'Please provide longitude'],
    min: [-180, 'Longitude must be between -180 and 180'],
    max: [180, 'Longitude must be between -180 and 180']
  },
  price_per_day: {
    type: Number,
    min: [0, 'Price cannot be negative']
  },
  amenities: {
    type: [String],
    default: []
  },
  images: {
    type: [String],
    default: []
  },
  contact_phone: {
    type: String,
    required: [true, 'Please provide a contact phone'],
    trim: true
  },
  contact_whatsapp: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'suspended'],
    default: 'pending',
    index: true
  },
  views: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for search and filtering
listingSchema.index({ status: 1, type: 1 });
listingSchema.index({ neighborhood: 1, status: 1 });
listingSchema.index({ price_per_day: 1, status: 1 });
listingSchema.index({ averageRating: -1, status: 1 });
listingSchema.index({ views: -1, status: 1 });
listingSchema.index({ reviewCount: -1, status: 1 });

// Text search index
listingSchema.index({
  title: 'text',
  description: 'text',
  neighborhood: 'text'
});

// Geospatial index for location-based queries
listingSchema.index({ latitude: 1, longitude: 1 });

const Listing = mongoose.model('Listing', listingSchema);

export default Listing;

