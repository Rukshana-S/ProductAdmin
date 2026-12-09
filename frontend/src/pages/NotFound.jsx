import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function NotFound() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-card__icon">
          <Compass size={32} />
        </div>
        <span className="not-found-card__code">404</span>
        <h1>Page not found</h1>
        <p>
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="not-found-card__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} />
            <span>Go Back</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/')}
          >
            {isAuthenticated ? <LayoutDashboard size={16} /> : <Home size={16} />}
            <span>{isAuthenticated ? 'Return to Dashboard' : 'Return Home'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
