import express from 'express';
import {
  getPendingListings,
  approveListing,
  suspendListing,
  getAllListings,
  getPendingReviews,
  approveReview,
  suspendReview,
  suspendUser,
  unsuspendUser,
  getAllUsers
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(admin); // All routes require admin role

// Listing moderation
router.get('/listings/pending', getPendingListings);
router.get('/listings', getAllListings);
router.put('/listings/:id/approve', approveListing);
router.put('/listings/:id/suspend', suspendListing);

// Review moderation
router.get('/reviews/pending', getPendingReviews);
router.put('/reviews/:id/approve', approveReview);
router.put('/reviews/:id/suspend', suspendReview);

// User management
router.get('/users', getAllUsers);
router.put('/users/:id/suspend', suspendUser);
router.put('/users/:id/unsuspend', unsuspendUser);

export default router;

