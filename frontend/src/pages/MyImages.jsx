import { useState, useEffect } from 'react';
import api from '../services/api';
import { Trash2, Download, Heart, Image as ImageIcon } from 'lucide-react';
import './Gallery.css';

function MyImages() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyImages();
  }, []);

  const fetchMyImages = async () => {
    try {
      const response = await api.get('/images/my-images');
      if (response.data.success) {
        setImages(response.data.data.images);
      }
    } catch (error) {
      console.error('Failed to fetch images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      await api.delete(`/images/${id}`);
      setImages(images.filter((img) => img.id !== id));
    } catch (error) {
      console.error('Failed to delete image:', error);
    }
  };

  const handleDownload = (imageUrl, id) => {
    const link = document.createElement('a');
    link.href = `http://localhost:5000${imageUrl}`;
    link.download = `ai-generated-${id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="gallery-page">
        <div className="container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your images...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gallery-page">
      <div className="container">
        <div className="gallery-header">
          <h1>My Images</h1>
          <p>Your AI-generated image collection</p>
        </div>

        {images.length === 0 ? (
          <div className="empty-state">
            <ImageIcon size={64} color="var(--text-disabled)" />
            <p>You haven't generated any images yet</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {images.map((image) => (
              <div key={image.id} className="gallery-item">
                <img
                  src={`http://localhost:5000${image.image_url}`}
                  alt={image.prompt}
                  loading="lazy"
                />
                <div className="gallery-item-info">
                  <p className="gallery-prompt">{image.prompt}</p>
                  <div className="image-actions">
                    <button
                      onClick={() => handleDownload(image.image_url, image.id)}
                      className="btn-icon"
                      title="Download"
                    >
                      <Download size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(image.id)}
                      className="btn-icon"
                      title="Delete"
                    >
                      <Trash2 size={18} color="var(--secondary-main)" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyImages;
