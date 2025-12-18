import express from 'express';
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  checkFavorite
} from '../controllers/favoriteController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All routes require authentication

router.get('/', getFavorites);
router.get('/check/:listingId', checkFavorite);
router.post('/', addFavorite);
router.delete('/:listingId', removeFavorite);

export default router;

