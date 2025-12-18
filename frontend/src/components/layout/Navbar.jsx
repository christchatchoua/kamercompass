import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🗺️</span>
          <span className="brand-text">KamerCompass</span>
        </Link>

        <div className="navbar-menu">
          <Link to="/listings" className="navbar-link">
            Explore
          </Link>
          
          {isAuthenticated ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" className="navbar-link">
                  Admin
                </Link>
              )}
              <Link to="/dashboard" className="navbar-link">
                Dashboard
              </Link>
              <Link to="/listings/create" className="navbar-link">
                Add Listing
              </Link>
              <div className="navbar-user">
                <span className="navbar-username">{user.name}</span>
                <button onClick={handleLogout} className="btn btn-sm btn-outline">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Login
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

