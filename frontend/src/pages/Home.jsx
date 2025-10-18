import { Link } from 'react-router-dom';
import { Sparkles, Zap, Shield, Palette } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Home.css';

function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Create Stunning AI Images
              <br />
              <span className="gradient-text">In Seconds</span>
            </h1>
            <p className="hero-description">
              Transform your ideas into beautiful images using the power of AI.
              Just describe what you want, and watch the magic happen.
            </p>
            <div className="hero-actions">
              {isAuthenticated ? (
                <Link to="/generate" className="btn btn-primary btn-lg">
                  <Sparkles size={20} />
                  Start Creating
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Get Started Free
                  </Link>
                  <Link to="/gallery" className="btn btn-secondary btn-lg">
                    View Gallery
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose Our AI Generator?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary-main)' }}>
                <Zap size={32} />
              </div>
              <h3>Lightning Fast</h3>
              <p>Generate high-quality images in seconds. No waiting, no hassle.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ backgroundColor: '#FEF7E0', color: 'var(--warning-main)' }}>
                <Palette size={32} />
              </div>
              <h3>Unlimited Creativity</h3>
              <p>From realistic photos to artistic masterpieces, create anything you imagine.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ backgroundColor: '#E6F4EA', color: 'var(--success-main)' }}>
                <Shield size={32} />
              </div>
              <h3>Safe & Secure</h3>
              <p>Your data and images are protected with enterprise-grade security.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Create Amazing Images?</h2>
            <p>Join thousands of creators using AI to bring their ideas to life</p>
            <Link to={isAuthenticated ? '/generate' : '/register'} className="btn btn-primary btn-lg">
              <Sparkles size={20} />
              {isAuthenticated ? 'Start Creating' : 'Get Started Now'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
