import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, User, LogOut, Image, Home, LayoutGrid } from 'lucide-react';
import './Navbar.css';

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Sparkles size={24} />
          <span>AI Image Generator</span>
        </Link>

        <div className="navbar-menu">
          <Link to="/" className="nav-link">
            <Home size={18} />
            <span>Home</span>
          </Link>
          <Link to="/gallery" className="nav-link">
            <LayoutGrid size={18} />
            <span>Gallery</span>
          </Link>
          {isAuthenticated && (
            <>
              <Link to="/generate" className="nav-link nav-link-primary">
                <Sparkles size={18} />
                <span>Generate</span>
              </Link>
              <Link to="/my-images" className="nav-link">
                <Image size={18} />
                <span>My Images</span>
              </Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">
                <User size={18} />
                <span>{user?.username}</span>
              </Link>
              <button onClick={handleLogout} className="btn-icon" title="Logout">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
