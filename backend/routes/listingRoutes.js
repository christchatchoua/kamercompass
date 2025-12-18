import express from 'express';
import {
  getListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  getMyListings
} from '../controllers/listingController.js';
import { protect, hostOrAdmin, optionalAuth } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation middleware
const validateListing = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('type').isIn(['hotel', 'apartment', 'house', 'room', 'restaurant', 'place']).withMessage('Invalid listing type'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 }),
  body('neighborhood').trim().notEmpty().withMessage('Neighborhood is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  body('contact_phone').trim().notEmpty().withMessage('Contact phone is required')
];

router.get('/', optionalAuth, getListings);
router.get('/my/listings', protect, getMyListings);
router.get('/:id', optionalAuth, getListing);
router.post('/', protect, uploadImages, validateListing, createListing);
router.put('/:id', protect, uploadImages, updateListing);
router.delete('/:id', protect, deleteListing);

export default router;

