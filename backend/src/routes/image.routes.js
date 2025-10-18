const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const imageController = require('../controllers/image.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const rateLimit = require('express-rate-limit');

// Rate limiting for image generation (max 10 requests per hour)
const generateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: {
    success: false,
    message: 'Too many image generation requests. Please try again later.'
  }
});

// Validation rules
const generateValidation = [
  body('prompt')
    .trim()
    .notEmpty()
    .withMessage('Prompt is required')
    .isLength({ min: 3, max: 500 })
    .withMessage('Prompt must be between 3 and 500 characters'),
  body('negative_prompt')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Negative prompt must not exceed 500 characters'),
  body('size')
    .optional()
    .isIn(['256x256', '512x512', '768x768', '1024x1024'])
    .withMessage('Invalid size. Must be 256x256, 512x512, 768x768, or 1024x1024'),
  body('model')
    .optional()
    .trim(),
  body('seed')
    .optional()
    .isInt({ min: 0, max: 999999 })
    .withMessage('Seed must be between 0 and 999999')
];

// Routes
router.post(
  '/generate',
  authenticateToken,
  generateLimiter,
  generateValidation,
  imageController.generateImage
);

router.get('/my-images', authenticateToken, imageController.getUserImages);
router.get('/favorites', authenticateToken, imageController.getFavorites);
router.get('/search', authenticateToken, imageController.searchImages);
router.get('/gallery', imageController.getPublicGallery);
router.get('/:id', imageController.getImage);
router.delete('/:id', authenticateToken, imageController.deleteImage);
router.post('/:id/favorite', authenticateToken, imageController.toggleFavorite);

module.exports = router;
