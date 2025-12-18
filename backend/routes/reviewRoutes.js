import express from 'express';
import {
  getListingReviews,
  createReview,
  updateReview,
  deleteReview,
  getMyReview
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation middleware
const validateReview = [
  body('listing').notEmpty().withMessage('Listing ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 })
];

router.get('/listing/:listingId', getListingReviews);
router.get('/listing/:listingId/my', protect, getMyReview);
router.post('/', protect, validateReview, createReview);
router.put('/:id', protect, validateReview, updateReview);
router.delete('/:id', protect, deleteReview);

export default router;

