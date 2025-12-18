import Review from '../models/Review.js';
import Listing from '../models/Listing.js';
import { validationResult } from 'express-validator';

// Helper function to update listing rating
const updateListingRating = async (listingId) => {
  const reviews = await Review.find({ listing: listingId, status: 'approved' });
  
  if (reviews.length === 0) {
    await Listing.findByIdAndUpdate(listingId, {
      averageRating: 0,
      reviewCount: 0
    });
    return;
  }

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = (totalRating / reviews.length).toFixed(1);

  await Listing.findByIdAndUpdate(listingId, {
    averageRating: parseFloat(averageRating),
    reviewCount: reviews.length
  });
};

// @desc    Get reviews for a listing
// @route   GET /api/reviews/listing/:listingId
// @access  Public
export const getListingReviews = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { status = 'approved' } = req.query;

    const reviews = await Review.find({ listing: listingId, status })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { listing, rating, comment } = req.body;

    // Check if listing exists
    const listingExists = await Listing.findById(listing);
    if (!listingExists) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check if user already reviewed this listing
    const existingReview = await Review.findOne({
      listing,
      user: req.user.id
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this listing' });
    }

    // Create review
    const review = await Review.create({
      listing,
      user: req.user.id,
      rating,
      comment: comment || ''
    });

    // Update listing rating
    await updateListingRating(listing);

    const populatedReview = await Review.findById(review._id).populate('user', 'name');

    res.status(201).json({
      success: true,
      data: populatedReview
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Owner/Admin)
export const updateReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check ownership
    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }

    review = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('user', 'name');

    // Update listing rating
    await updateListingRating(review.listing);

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Owner/Admin)
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check ownership
    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    const listingId = review.listing;

    await review.deleteOne();

    // Update listing rating
    await updateListingRating(listingId);

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's review for a listing
// @route   GET /api/reviews/listing/:listingId/my
// @access  Private
export const getMyReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      listing: req.params.listingId,
      user: req.user.id
    }).populate('user', 'name');

    if (!review) {
      return res.json({
        success: true,
        data: null
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

