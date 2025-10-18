import { useState, useEffect } from 'react';
import { Sparkles, Download, AlertCircle, Loader } from 'lucide-react';
import api from '../services/api';
import { getSocket, onGenerationCompleted, onGenerationFailed } from '../services/socket';
import './Generator.css';

function Generator() {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [size, setSize] = useState('512x512');
  const [generating, setGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

  useEffect(() => {
    // Initialize socket connection
    const socket = getSocket();

    // Listen for generation events
    onGenerationCompleted((data) => {
      setGeneratedImage(data.image);
      setGenerating(false);
      setProgress('');
    });

    onGenerationFailed((data) => {
      setError(data.error);
      setGenerating(false);
      setProgress('');
    });

    return () => {
      // Clean up socket listeners
    };
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setGeneratedImage(null);
    setGenerating(true);
    setProgress('Initializing AI model...');

    try {
      const response = await api.post('/images/generate', {
        prompt,
        negative_prompt: negativePrompt,
        size
      });

      if (response.data.success) {
        setProgress('Generating image...');
        // Image will be set via socket event
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate image');
      setGenerating(false);
      setProgress('');
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = `http://localhost:5000${generatedImage.image_url}`;
      link.download = `ai-generated-${generatedImage.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="generator-page">
      <div className="container">
        <div className="generator-header">
          <h1>AI Image Generator</h1>
          <p>Describe your vision and watch it come to life</p>
        </div>

        <div className="generator-grid">
          {/* Left side - Form */}
          <div className="generator-form-container">
            <form onSubmit={handleGenerate} className="generator-form">
              <div className="form-group">
                <label htmlFor="prompt">What do you want to create?</label>
                <textarea
                  id="prompt"
                  rows="4"
                  placeholder="e.g., A serene mountain landscape at sunset with a lake in the foreground..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  required
                  disabled={generating}
                />
              </div>

              <div className="form-group">
                <label htmlFor="negativePrompt">What to avoid (optional)</label>
                <textarea
                  id="negativePrompt"
                  rows="2"
                  placeholder="e.g., blurry, low quality, distorted..."
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  disabled={generating}
                />
              </div>

              <div className="form-group">
                <label htmlFor="size">Image Size</label>
                <select
                  id="size"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  disabled={generating}
                >
                  <option value="256x256">256 × 256 (Small)</option>
                  <option value="512x512">512 × 512 (Medium)</option>
                  <option value="768x768">768 × 768 (Large)</option>
                  <option value="1024x1024">1024 × 1024 (Extra Large)</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full btn-lg"
                disabled={generating}
              >
                {generating ? (
                  <>
                    <Loader className="spinner-icon" size={20} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Generate Image
                  </>
                )}
              </button>
            </form>

            {error && (
              <div className="error-message">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Right side - Generated Image */}
          <div className="generator-result">
            {generating && (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>{progress}</p>
              </div>
            )}

            {!generating && !generatedImage && !error && (
              <div className="empty-state">
                <Sparkles size={64} color="var(--primary-main)" />
                <p>Your generated image will appear here</p>
              </div>
            )}

            {generatedImage && (
              <div className="result-container">
                <img
                  src={`http://localhost:5000${generatedImage.image_url}`}
                  alt={generatedImage.prompt}
                  className="generated-image"
                />
                <div className="result-actions">
                  <button onClick={handleDownload} className="btn btn-primary">
                    <Download size={18} />
                    Download
                  </button>
                </div>
                <div className="result-info">
                  <p className="prompt-text">{generatedImage.prompt}</p>
                  <div className="meta-info">
                    <span>Size: {generatedImage.size}</span>
                    <span>Model: {generatedImage.model_used}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Generator;
