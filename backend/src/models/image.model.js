const db = require('../config/database');

class Image {
  // Create new image
  static async create(imageData) {
    const { user_id, prompt, negative_prompt, image_url, model_used, size, seed } = imageData;
    const query = `
      INSERT INTO images (user_id, prompt, negative_prompt, image_url, model_used, size, seed)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(query, [
      user_id,
      prompt,
      negative_prompt || null,
      image_url,
      model_used || 'stable-diffusion',
      size || '512x512',
      seed || null
    ]);
    return result.insertId;
  }

  // Get all images by user
  static async findByUserId(userId, limit = 50, offset = 0) {
    const query = `
      SELECT * FROM images
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(query, [userId, limit, offset]);
    return rows;
  }

  // Get single image by ID
  static async findById(id) {
    const query = 'SELECT * FROM images WHERE id = ?';
    const [rows] = await db.execute(query, [id]);
    return rows[0];
  }

  // Get public gallery (all images)
  static async getPublicGallery(limit = 50, offset = 0) {
    const query = `
      SELECT i.*, u.username
      FROM images i
      JOIN users u ON i.user_id = u.id
      ORDER BY i.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(query, [limit, offset]);
    return rows;
  }

  // Search images by prompt
  static async searchByPrompt(userId, searchTerm, limit = 50) {
    const query = `
      SELECT * FROM images
      WHERE user_id = ? AND prompt LIKE ?
      ORDER BY created_at DESC
      LIMIT ?
    `;
    const [rows] = await db.execute(query, [userId, `%${searchTerm}%`, limit]);
    return rows;
  }

  // Delete image
  static async delete(id, userId) {
    const query = 'DELETE FROM images WHERE id = ? AND user_id = ?';
    const [result] = await db.execute(query, [id, userId]);
    return result.affectedRows > 0;
  }

  // Toggle favorite
  static async toggleFavorite(imageId, userId) {
    // Check if already favorited
    const checkQuery = 'SELECT * FROM favorites WHERE user_id = ? AND image_id = ?';
    const [existing] = await db.execute(checkQuery, [userId, imageId]);

    if (existing.length > 0) {
      // Remove from favorites
      const deleteQuery = 'DELETE FROM favorites WHERE user_id = ? AND image_id = ?';
      await db.execute(deleteQuery, [userId, imageId]);
      return { favorited: false };
    } else {
      // Add to favorites
      const insertQuery = 'INSERT INTO favorites (user_id, image_id) VALUES (?, ?)';
      await db.execute(insertQuery, [userId, imageId]);
      return { favorited: true };
    }
  }

  // Get user favorites
  static async getFavorites(userId, limit = 50, offset = 0) {
    const query = `
      SELECT i.*, f.created_at as favorited_at
      FROM images i
      JOIN favorites f ON i.id = f.image_id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.execute(query, [userId, limit, offset]);
    return rows;
  }

  // Get image count for user
  static async getCountByUser(userId) {
    const query = 'SELECT COUNT(*) as count FROM images WHERE user_id = ?';
    const [rows] = await db.execute(query, [userId]);
    return rows[0].count;
  }
}

module.exports = Image;
