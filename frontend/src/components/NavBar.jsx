import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        MediSlot
      </Link>

      <nav className="navbar-links" aria-label="Main navigation">
        {!token && (
          <Link to="/" className={isActive('/')}>
            Login
          </Link>
        )}
        <Link to="/book" className={isActive('/book')}>
          Book Appointment
        </Link>
        <Link to="/my-appointments" className={isActive('/my-appointments')}>
          My Appointments
        </Link>
        {role === 'doctor' && (
          <Link to="/doctor" className={isActive('/doctor')}>
            Doctor Panel
          </Link>
        )}
      </nav>

      {token && (
        <div className="navbar-user">
          <span>{user?.name || 'User'}</span>
          {role && <span className="role-chip">{role}</span>}
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
