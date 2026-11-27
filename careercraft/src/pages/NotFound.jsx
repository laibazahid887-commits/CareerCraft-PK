import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./NotFound.css";

function NotFound() {
  const { user } = useAuth();

  return (
    <main className="notfound-page">
      <div className="notfound-card">
        <Link to="/" className="notfound-brand">
          CareerCraft <span>PK</span>
        </Link>

        <div className="notfound-badge">404 Error</div>

        <h1 className="notfound-title">Page Not Found</h1>

        <p className="notfound-description">
          The page you are looking for doesn't exist, has been moved, or the link
          may be incorrect.
        </p>

        <div className="notfound-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="notfound-btn notfound-btn-primary">
                Return to Dashboard
              </Link>
              <Link to="/" className="notfound-btn notfound-btn-secondary">
                Go to Home
              </Link>
            </>
          ) : (
            <>
              <Link to="/" className="notfound-btn notfound-btn-primary">
                Return to Home
              </Link>
              <Link to="/login" className="notfound-btn notfound-btn-secondary">
                Log In
              </Link>
            </>
          )}
        </div>

        <div className="notfound-links">
          <span className="notfound-links-label">Quick Links:</span>
          <div className="notfound-links-grid">
            <Link to="/careers" className="notfound-link-item">
              Career Explorer
            </Link>
            {user ? (
              <>
                <Link to="/job-applications" className="notfound-link-item">
                  Job Applications
                </Link>
                <Link to="/resume-analyzer" className="notfound-link-item">
                  Resume Analyzer
                </Link>
                <Link to="/interview-preparation" className="notfound-link-item">
                  Interview Prep
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="notfound-link-item">
                  Create Account
                </Link>
                <Link to="/login" className="notfound-link-item">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default NotFound;
