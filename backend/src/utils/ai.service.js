const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class AIService {
  constructor() {
    this.huggingFaceApiKey = process.env.HUGGINGFACE_API_KEY;
    this.huggingFaceUrl = 'https://api-inference.huggingface.co/models/';
    // Using a reliable, fast model
    this.defaultModel = 'runwayml/stable-diffusion-v1-5';
  }

  /**
   * Generate image using Hugging Face Inference API
   */
  async generateImage(options) {
    const {
      prompt,
      negative_prompt = '',
      size = '512x512',
      model = this.defaultModel,
      seed = null
    } = options;

    try {
      console.log('🎨 Starting AI image generation...');
      console.log('📝 Prompt:', prompt);
      console.log('🔑 API Key present:', !!this.huggingFaceApiKey);

      if (!this.huggingFaceApiKey) {
        throw new Error('HuggingFace API key is not configured. Please set HUGGINGFACE_API_KEY in .env file.');
      }

      // Use simple payload - just send the prompt
      const payload = {
        inputs: prompt
      };

      console.log('🚀 Calling HuggingFace API...');

      // Make request to Hugging Face with retry logic
      let response;
      let retries = 3;

      while (retries > 0) {
        try {
          response = await axios.post(
            `${this.huggingFaceUrl}${model}`,
            payload,
            {
              headers: {
                'Authorization': `Bearer ${this.huggingFaceApiKey}`,
                'Content-Type': 'application/json'
              },
              responseType: 'arraybuffer',
              timeout: 180000 // 3 minutes timeout
            }
          );
          break; // Success, exit retry loop
        } catch (err) {
          console.error(`❌ Attempt ${4 - retries}/3 failed:`, err.message);

          if (err.response) {
            console.error('Response status:', err.response.status);

            if (err.response.status === 503) {
              // Model is loading, wait and retry
              const waitTime = (4 - retries) * 20; // Progressive wait: 20s, 40s, 60s
              console.log(`⏳ Model is loading, waiting ${waitTime} seconds before retry...`);
              await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
              retries--;
              if (retries === 0) {
                throw new Error('AI model is taking too long to load. Please try again in a few minutes. The model needs to "wake up" on first use.');
              }
              continue;
            } else if (err.response.status === 401) {
              throw new Error('Invalid HuggingFace API key. Please check your API key configuration.');
            } else if (err.response.status === 400) {
              const errorText = err.response.data?.toString?.() || 'Unknown error';
              throw new Error(`Invalid request to AI model: ${errorText}`);
            }
          }

          throw err;
        }
      }

      if (!response || !response.data) {
        throw new Error('No response data received from AI service');
      }

      console.log('✅ Image generated successfully!');

      // Save image to file system
      const timestamp = Date.now();
      const filename = `generated_${timestamp}_${Math.random().toString(36).substring(7)}.png`;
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
        seed: seed || Math.floor(Math.random() * 1000000),
        model: model
      };
    } catch (error) {
      console.error('❌ AI Service Error:', error.message);
      console.error('Stack:', error.stack);

      // Re-throw with clear message
      throw error;
    }
  }

  /**
   * Check if model is available
   */
  async checkModelStatus(model) {
    try {
      const response = await axios.get(
        `${this.huggingFaceUrl}${model || this.defaultModel}`,
        {
          headers: {
            'Authorization': `Bearer ${this.huggingFaceApiKey}`
          }
        }
      );
      return { available: true, status: response.status };
    } catch (error) {
      return { available: false, error: error.message };
    }
  }
}

module.exports = new AIService();
