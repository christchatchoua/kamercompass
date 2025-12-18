import Listing from '../models/Listing.js';
import { body, validationResult } from 'express-validator';

// @desc    Get all listings (with filters)
// @route   GET /api/listings
// @access  Public
export const getListings = async (req, res) => {
  try {
    const {
      type,
      neighborhood,
      minPrice,
      maxPrice,
      minRating,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      status = 'approved',
      limit = 20,
      page = 1
    } = req.query;

    // Build query
    const query = { status };

    if (type) {
      query.type = type;
    }

    if (neighborhood) {
      query.neighborhood = new RegExp(neighborhood, 'i');
    }

    if (minPrice || maxPrice) {
      query.price_per_day = {};
      if (minPrice) query.price_per_day.$gte = Number(minPrice);
      if (maxPrice) query.price_per_day.$lte = Number(maxPrice);
    }

    if (minRating) {
      query.averageRating = { $gte: Number(minRating) };
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Build sort
    const sort = {};
    if (sortBy === 'rating') {
      sort.averageRating = sortOrder === 'asc' ? 1 : -1;
      sort.reviewCount = -1; // Secondary sort by review count
    } else if (sortBy === 'price') {
      sort.price_per_day = sortOrder === 'asc' ? 1 : -1;
    } else if (sortBy === 'trending') {
      sort.views = -1;
      sort.reviewCount = -1;
      sort.averageRating = -1;
    } else {
      sort.createdAt = sortOrder === 'asc' ? 1 : -1;
    }

    const skip = (Number(page) - 1) * Number(limit);

    // Execute query
    const listings = await Listing.find(query)
      .populate('owner', 'name email phone')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    const total = await Listing.countDocuments(query);

    res.json({
      success: true,
      count: listings.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: listings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single listing
// @route   GET /api/listings/:id
// @access  Public
export const getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('owner', 'name email phone');

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Increment views
    listing.views += 1;
    await listing.save();

    res.json({
      success: true,
      data: listing
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new listing
// @route   POST /api/listings
// @access  Private (Host/Admin)
export const createListing = async (req, res) => {
  try {
    // Validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Handle image uploads
    const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    // Handle amenities - ensure it's always an array
    // When using FormData, multer can return amenities as array or single value
    let amenities = [];
    if (req.body.amenities) {
      amenities = Array.isArray(req.body.amenities) 
        ? req.body.amenities.filter(a => a && a.trim()) 
        : [req.body.amenities].filter(a => a && a.trim());
    }

    const listingData = {
      ...req.body,
      owner: req.user.id,
      city: 'Douala', // Always Douala
      images,
      amenities, // Use the processed amenities array
      latitude: Number(req.body.latitude),
      longitude: Number(req.body.longitude),
      price_per_day: req.body.price_per_day ? Number(req.body.price_per_day) : undefined
    };

    const listing = await Listing.create(listingData);

    // Update user role to host if not already
    if (req.user.role === 'user') {
      const User = (await import('../models/User.js')).default;
      await User.findByIdAndUpdate(req.user.id, { role: 'host' });
    }

    res.status(201).json({
      success: true,
      data: listing
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update listing
// @route   PUT /api/listings/:id
// @access  Private (Owner/Admin)
export const updateListing = async (req, res) => {
  try {
    let listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check ownership
    if (listing.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this listing' });
    }

    // Handle existing images from request (comma-separated string)
    let imagesToKeep = listing.images || [];
    if (req.body.existingImages) {
      imagesToKeep = req.body.existingImages.split(',').filter(img => img.trim());
      delete req.body.existingImages;
    }

    // Handle amenities - ensure it's always an array
    let amenities = listing.amenities || [];
    if (req.body.amenities) {
      amenities = Array.isArray(req.body.amenities) 
        ? req.body.amenities.filter(a => a && a.trim()) 
        : [req.body.amenities].filter(a => a && a.trim());
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);
      req.body.images = [...imagesToKeep, ...newImages];
    } else {
      req.body.images = imagesToKeep;
    }
    
    req.body.amenities = amenities; // Set the processed amenities array

    // Convert coordinates and price
    if (req.body.latitude) req.body.latitude = Number(req.body.latitude);
    if (req.body.longitude) req.body.longitude = Number(req.body.longitude);
    if (req.body.price_per_day) req.body.price_per_day = Number(req.body.price_per_day);

    listing = await Listing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: listing
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete listing
// @route   DELETE /api/listings/:id
// @access  Private (Owner/Admin)
export const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check ownership
    if (listing.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await listing.deleteOne();

    res.json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's listings
// @route   GET /api/listings/my/listings
// @access  Private
export const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user.id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: listings.length,
      data: listings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

