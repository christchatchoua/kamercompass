import Listing from '../models/Listing.js';
import Review from '../models/Review.js';
import User from '../models/User.js';

// @desc    Get pending listings
// @route   GET /api/admin/listings/pending
// @access  Private/Admin
export const getPendingListings = async (req, res) => {
  try {
    const listings = await Listing.find({ status: 'pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      count: listings.length,
      data: listings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve listing
// @route   PUT /api/admin/listings/:id/approve
// @access  Private/Admin
export const approveListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    listing.status = 'approved';
    await listing.save();

    res.json({
      success: true,
      data: listing
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Suspend listing
// @route   PUT /api/admin/listings/:id/suspend
// @access  Private/Admin
export const suspendListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    listing.status = 'suspended';
    await listing.save();

    res.json({
      success: true,
      data: listing
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all listings (admin view)
// @route   GET /api/admin/listings
// @access  Private/Admin
export const getAllListings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};

    const skip = (Number(page) - 1) * Number(limit);

    const listings = await Listing.find(query)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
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

// @desc    Get pending reviews
// @route   GET /api/admin/reviews/pending
// @access  Private/Admin
export const getPendingReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ status: 'pending' })
      .populate('user', 'name email')
      .populate('listing', 'title')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve review
// @route   PUT /api/admin/reviews/:id/approve
// @access  Private/Admin
export const approveReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    review.status = 'approved';
    await review.save();

    // Update listing rating
    const Listing = (await import('../models/Listing.js')).default;
    const reviews = await Review.find({ listing: review.listing, status: 'approved' });
    
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = (totalRating / reviews.length).toFixed(1);
      await Listing.findByIdAndUpdate(review.listing, {
        averageRating: parseFloat(averageRating),
        reviewCount: reviews.length
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Suspend review
// @route   PUT /api/admin/reviews/:id/suspend
// @access  Private/Admin
export const suspendReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    review.status = 'suspended';
    await review.save();

    // Update listing rating
    const Listing = (await import('../models/Listing.js')).default;
    const reviews = await Review.find({ listing: review.listing, status: 'approved' });
    
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = (totalRating / reviews.length).toFixed(1);
      await Listing.findByIdAndUpdate(review.listing, {
        averageRating: parseFloat(averageRating),
        reviewCount: reviews.length
      });
    } else {
      await Listing.findByIdAndUpdate(review.listing, {
        averageRating: 0,
        reviewCount: 0
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Suspend user
// @route   PUT /api/admin/users/:id/suspend
// @access  Private/Admin
export const suspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isSuspended = true;
    await user.save();

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Unsuspend user
// @route   PUT /api/admin/users/:id/unsuspend
// @access  Private/Admin
export const unsuspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isSuspended = false;
    await user.save();

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments({});

    res.json({
      success: true,
      count: users.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

