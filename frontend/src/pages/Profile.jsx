import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Image, Calendar } from 'lucide-react';
import './Profile.css';

function Profile() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total_images: 0, today_images: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/users/profile');
      if (response.data.success) {
        setStats(response.data.data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-container">
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                <User size={48} />
              </div>
              <h1>{user?.username}</h1>
              <p>{user?.email}</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary-main)' }}>
                  <Image size={24} />
                </div>
                <div className="stat-content">
                  <h3>{stats.total_images}</h3>
                  <p>Total Images</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ backgroundColor: '#E6F4EA', color: 'var(--success-main)' }}>
                  <Calendar size={24} />
                </div>
                <div className="stat-content">
                  <h3>{stats.today_images}</h3>
                  <p>Today's Images</p>
                </div>
              </div>
            </div>

            <div className="profile-info">
              <div className="info-row">
                <span className="info-label">Member Since</span>
                <span className="info-value">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
