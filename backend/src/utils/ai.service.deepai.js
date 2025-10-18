const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

/**
 * DeepAI Text-to-Image API
 * REAL AI Image Generation
 * FREE: 5 API calls/month, then $5 for 500 calls
 * Get API key from: https://deepai.org/machine-learning-model/text2img
 */

class DeepAIService {
  constructor() {
    this.apiKey = process.env.DEEPAI_API_KEY;
    this.apiUrl = 'https://api.deepai.org/api/text2img';
  }

  /**
   * Generate image using DeepAI
   */
  async generateImage(options) {
    const {
      prompt,
      negative_prompt = '',
      size = '512x512',
      seed = null
    } = options;

    try {
      console.log('🎨 Starting AI image generation...');
      console.log('📝 Prompt:', prompt);

      if (!this.apiKey) {
        throw new Error('DeepAI API key is not configured. Please set DEEPAI_API_KEY in .env file.');
      }

      // Prepare form data
      const formData = new URLSearchParams();
      formData.append('text', prompt);

      if (negative_prompt) {
        formData.append('negative_prompt', negative_prompt);
      }

      console.log('🚀 Calling DeepAI API...');

      // Call DeepAI API
      const response = await axios.post(this.apiUrl, formData, {
        headers: {
          'api-key': this.apiKey,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 60000 // 1 minute timeout
      });

      if (!response.data || !response.data.output_url) {
        throw new Error('No image URL received from DeepAI');
      }

      console.log('✅ Image generated successfully!');
      console.log('🔗 Image URL:', response.data.output_url);

      // Download the generated image
      const imageResponse = await axios.get(response.data.output_url, {
        responseType: 'arraybuffer',
        timeout: 30000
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
        model: 'deepai-text2img'
      };
    } catch (error) {
      console.error('❌ DeepAI Service Error:', error.message);

      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);

        if (error.response.status === 401) {
          throw new Error('Invalid DeepAI API key. Please check your API key configuration.');
        } else if (error.response.status === 402) {
          throw new Error('DeepAI API quota exceeded. Please upgrade your plan or wait for reset.');
        }
      }

      throw new Error(`Failed to generate image: ${error.message}`);
    }
  }
}

module.exports = new DeepAIService();
