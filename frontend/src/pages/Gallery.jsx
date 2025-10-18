import { useState, useEffect } from 'react';
import api from '../services/api';
import { Image as ImageIcon } from 'lucide-react';
import './Gallery.css';

function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      const response = await api.get('/images/gallery');
      if (response.data.success) {
        setImages(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch gallery:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="gallery-page">
        <div className="container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading gallery...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gallery-page">
      <div className="container">
        <div className="gallery-header">
          <h1>Public Gallery</h1>
          <p>Explore amazing AI-generated images from our community</p>
        </div>

        {images.length === 0 ? (
          <div className="empty-state">
            <ImageIcon size={64} color="var(--text-disabled)" />
            <p>No images in gallery yet</p>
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
                  <span className="gallery-author">by {image.username}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Gallery;
