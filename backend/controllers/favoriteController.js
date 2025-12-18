import Favorite from '../models/Favorite.js';
import Listing from '../models/Listing.js';

// @desc    Get user's favorites
// @route   GET /api/favorites
// @access  Private
export const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user.id })
      .populate({
        path: 'listing',
        populate: {
          path: 'owner',
          select: 'name phone'
        }
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: favorites.length,
      data: favorites
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add to favorites
// @route   POST /api/favorites
// @access  Private
export const addFavorite = async (req, res) => {
  try {
    const { listingId } = req.body;

    if (!listingId) {
      return res.status(400).json({ message: 'Listing ID is required' });
    }

    // Check if listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      user: req.user.id,
      listing: listingId
    });

    if (existingFavorite) {
      return res.status(400).json({ message: 'Listing already in favorites' });
    }

    // Create favorite
    const favorite = await Favorite.create({
      user: req.user.id,
      listing: listingId
    });

    const populatedFavorite = await Favorite.findById(favorite._id)
      .populate({
        path: 'listing',
        populate: {
          path: 'owner',
          select: 'name phone'
        }
      });

    res.status(201).json({
      success: true,
      data: populatedFavorite
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Remove from favorites
// @route   DELETE /api/favorites/:listingId
// @access  Private
export const removeFavorite = async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      user: req.user.id,
      listing: req.params.listingId
    });

    if (!favorite) {
      return res.status(404).json({ message: 'Favorite not found' });
    }

    await favorite.deleteOne();

    res.json({
      success: true,
      message: 'Removed from favorites'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check if listing is favorited
// @route   GET /api/favorites/check/:listingId
// @access  Private
export const checkFavorite = async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      user: req.user.id,
      listing: req.params.listingId
    });

    res.json({
      success: true,
      isFavorited: !!favorite
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

