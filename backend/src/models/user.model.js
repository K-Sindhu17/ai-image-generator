const db = require('../config/database');

class User {
  // Create new user
  static async create(userData) {
    const { username, email, password_hash } = userData;
    const query = `
      INSERT INTO users (username, email, password_hash)
      VALUES (?, ?, ?)
    `;
    const [result] = await db.execute(query, [username, email, password_hash]);
    return result.insertId;
  }

  // Find user by email
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await db.execute(query, [email]);
    return rows[0];
  }

  // Find user by ID
  static async findById(id) {
    const query = 'SELECT id, username, email, created_at FROM users WHERE id = ?';
    const [rows] = await db.execute(query, [id]);
    return rows[0];
  }

  // Find user by username
  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = ?';
    const [rows] = await db.execute(query, [username]);
    return rows[0];
  }

  // Update user
  static async update(id, userData) {
    const { username, email } = userData;
    const query = 'UPDATE users SET username = ?, email = ? WHERE id = ?';
    const [result] = await db.execute(query, [username, email, id]);
    return result.affectedRows > 0;
  }

  // Delete user
  static async delete(id) {
    const query = 'DELETE FROM users WHERE id = ?';
    const [result] = await db.execute(query, [id]);
    return result.affectedRows > 0;
  }

  // Get user stats
  static async getStats(userId) {
    const query = `
      SELECT
        COUNT(*) as total_images,
        COUNT(CASE WHEN DATE(created_at) = CURDATE() THEN 1 END) as today_images
      FROM images
      WHERE user_id = ?
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows[0];
  }
}

module.exports = User;
