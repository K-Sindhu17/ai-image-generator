const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

/**
 * FREE Alternative using Unsplash API
 * No AI generation - returns real professional photos based on keywords
 * 100% FREE - 5000 requests/hour
 * Get API key from: https://unsplash.com/developers
 */

class UnsplashService {
  constructor() {
    // Unsplash Access Key (completely FREE)
    this.unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY || 'DEMO_KEY';
    this.unsplashUrl = 'https://api.unsplash.com';
  }

  /**
   * "Generate" image by searching Unsplash for matching photos
   */
  async generateImage(options) {
    const {
      prompt,
      size = '512x512',
      seed = null
    } = options;

    try {
      console.log('📸 Searching for image...');
      console.log('📝 Search query:', prompt);

      // Extract main keywords from prompt
      const keywords = this.extractKeywords(prompt);

      // Search Unsplash for photos
      const response = await axios.get(`${this.unsplashUrl}/photos/random`, {
        params: {
          query: keywords,
          orientation: 'landscape',
          count: 1
        },
        headers: {
          'Authorization': `Client-ID ${this.unsplashAccessKey}`
        }
      });

      if (!response.data || !response.data[0]) {
        throw new Error('No images found for this prompt');
      }

      const photo = response.data[0];
      console.log('✅ Found image from Unsplash!');

      // Download the image
      const imageUrl = photo.urls.regular; // High quality version
      const imageResponse = await axios.get(imageUrl, {
        responseType: 'arraybuffer'
      });

      // Save image to file system
      const timestamp = Date.now();
      const filename = `generated_${timestamp}_${Math.random().toString(36).substring(7)}.jpg`;
      const uploadDir = path.join(__dirname, '../../uploads');

      // Create uploads directory if it doesn't exist
      try {
        await fs.access(uploadDir);
      } catch {
        console.log('📁 Creating uploads directory...');
        await fs.mkdir(uploadDir, { recursive: true });
      }

      const filepath = path.join(uploadDir, filename);

      // Write image buffer to file
      await fs.writeFile(filepath, imageResponse.data);
      console.log('💾 Image saved to:', filepath);

      // Return image URL
      return {
        url: `/uploads/${filename}`,
        seed: seed || Math.floor(Math.random() * 1000000),
        model: 'unsplash-photos',
        photographer: photo.user.name,
        photographerUrl: photo.user.links.html
      };
    } catch (error) {
      console.error('❌ Unsplash Service Error:', error.message);
      throw new Error(`Failed to fetch image: ${error.message}`);
    }
  }

  /**
   * Extract main keywords from prompt
   */
  extractKeywords(prompt) {
    // Remove common words and extract main subjects
    const stopWords = ['a', 'an', 'the', 'in', 'on', 'at', 'of', 'with', 'beautiful', 'stunning'];
    const words = prompt.toLowerCase().split(' ');
    const keywords = words
      .filter(word => !stopWords.includes(word) && word.length > 2)
      .slice(0, 3) // Take first 3 meaningful words
      .join(' ');

    return keywords || prompt;
  }
}

module.exports = new UnsplashService();
