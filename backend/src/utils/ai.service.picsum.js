const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

/**
 * SIMPLEST Alternative - Lorem Picsum
 * Random beautiful images - NO API KEY NEEDED
 * 100% FREE - Unlimited requests
 * Perfect for testing/demo
 */

class PicsumService {
  constructor() {
    this.baseUrl = 'https://picsum.photos';
  }

  /**
   * "Generate" image using Lorem Picsum
   */
  async generateImage(options) {
    const {
      prompt,
      size = '512x512',
      seed = null
    } = options;

    try {
      console.log('🎨 Generating image...');
      console.log('📝 Theme:', prompt);

      // Parse size
      const [width, height] = size.split('x').map(Number);
      const actualSeed = seed || Math.floor(Math.random() * 1000);

      // Get random image from Lorem Picsum
      const imageUrl = `${this.baseUrl}/seed/${actualSeed}/${width || 512}/${height || 512}`;

      console.log('🚀 Fetching image from Lorem Picsum...');

      // Download the image
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 30000
      });

      console.log('✅ Image fetched successfully!');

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
      await fs.writeFile(filepath, response.data);
      console.log('💾 Image saved to:', filepath);

      // Return image URL
      return {
        url: `/uploads/${filename}`,
        seed: actualSeed,
        model: 'lorem-picsum'
      };
    } catch (error) {
      console.error('❌ Picsum Service Error:', error.message);
      throw new Error(`Failed to generate image: ${error.message}`);
    }
  }
}

module.exports = new PicsumService();
