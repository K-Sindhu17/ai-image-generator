const { validationResult } = require('express-validator');
const Image = require('../models/image.model');
const aiService = require('../utils/ai.service');
const fs = require('fs').promises;
const path = require('path');

// Generate image using AI
exports.generateImage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { prompt, negative_prompt, size, model, seed } = req.body;
    const userId = req.user.id;

    // Get socket.io instance
    const io = req.app.get('io');

    // Emit generation started event
    io.emit('generation:started', {
      userId,
      prompt,
      status: 'processing'
    });

    // Call AI service to generate image
    const imageResult = await aiService.generateImage({
      prompt,
      negative_prompt,
      size: size || '512x512',
      model: model || 'stable-diffusion',
      seed
    });

    // Save image to database
    const imageId = await Image.create({
      user_id: userId,
      prompt,
      negative_prompt,
      image_url: imageResult.url,
      model_used: model || 'stable-diffusion',
      size: size || '512x512',
      seed: imageResult.seed
    });

    // Get the created image
    const image = await Image.findById(imageId);

    // Emit generation completed event
    io.emit('generation:completed', {
      userId,
      image,
      status: 'completed'
    });

    res.status(201).json({
      success: true,
      message: 'Image generated successfully',
      data: image
    });
  } catch (error) {
    console.error('Generate image error:', error);

    // Emit generation failed event
    const io = req.app.get('io');
    io.emit('generation:failed', {
      userId: req.user.id,
      error: error.message,
      status: 'failed'
    });

    res.status(500).json({
      success: false,
      message: 'Failed to generate image',
      error: error.message
    });
  }
};

// Get user's images
exports.getUserImages = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const images = await Image.findByUserId(userId, limit, offset);
    const total = await Image.getCountByUser(userId);

    res.json({
      success: true,
      data: {
        images,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      }
    });
  } catch (error) {
    console.error('Get user images error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch images',
      error: error.message
    });
  }
};

// Get single image
exports.getImage = async (req, res) => {
  try {
    const { id } = req.params;
    const image = await Image.findById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    res.json({
      success: true,
      data: image
    });
  } catch (error) {
    console.error('Get image error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch image',
      error: error.message
    });
  }
};

// Delete image
exports.deleteImage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const image = await Image.findById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    if (image.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this image'
      });
    }

    // Delete from database
    await Image.delete(id, userId);

    // Optionally delete file from storage
    // await fs.unlink(path.join(__dirname, '../../', image.image_url));

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete image',
      error: error.message
    });
  }
};

// Toggle favorite
exports.toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await Image.toggleFavorite(id, userId);

    res.json({
      success: true,
      message: result.favorited ? 'Added to favorites' : 'Removed from favorites',
      data: result
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle favorite',
      error: error.message
    });
  }
};

// Get favorites
exports.getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const favorites = await Image.getFavorites(userId, limit, offset);

    res.json({
      success: true,
      data: favorites
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorites',
      error: error.message
    });
  }
};

// Search images
exports.searchImages = async (req, res) => {
  try {
    const userId = req.user.id;
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query required'
      });
    }

    const images = await Image.searchByPrompt(userId, q);

    res.json({
      success: true,
      data: images
    });
  } catch (error) {
    console.error('Search images error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search images',
      error: error.message
    });
  }
};

// Get public gallery
exports.getPublicGallery = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const images = await Image.getPublicGallery(limit, offset);

    res.json({
      success: true,
      data: images
    });
  } catch (error) {
    console.error('Get public gallery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gallery',
      error: error.message
    });
  }
};
