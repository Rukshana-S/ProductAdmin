import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Boxes,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getRegistrationStatus } from '../services/auth';
import { validateEmail } from '../utils/helpers';

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login, isAuthenticated, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(null);

  const fromPath = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const status = await getRegistrationStatus(controller.signal);
        if (!controller.signal.aborted) {
          setRegistrationOpen(Boolean(status?.registrationOpen));
        }
      } catch {
        // Non-fatal; keep footer link neutral if backend is temporarily offline.
      }
    })();

    return () => controller.abort();
  }, []);

  if (!authLoading && isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!validateEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${data.user.name}.`, 'Signed In');
      navigate(fromPath, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Unable to sign in.';
      setSubmitError(msg);
      toast.error(msg, 'Sign-in Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__brand">
          <div className="auth-card__logo">
            <Boxes size={22} />
          </div>
          <div>
            <h2>ProductAdmin</h2>
            <p>Product &amp; Inventory Management</p>
          </div>
        </div>

        <div className="auth-card__heading">
          <h1>Sign in to your account</h1>
          <p>Enter your administrator credentials to access the dashboard.</p>
        </div>

        {location.state?.sessionExpired && !submitError && (
          <div className="alert alert--info" role="status">
            <ShieldCheck size={18} className="alert__icon" />
            <div>
              <strong>Session Expired</strong>
              <p>Your session has expired or is no longer valid. Please sign in again.</p>
            </div>
          </div>
        )}

        {submitError && (
          <div className="alert alert--danger" role="alert">
            <AlertCircle size={18} className="alert__icon" />
            <div>
              <strong>Sign-in Failed</strong>
              <p>{submitError}</p>
            </div>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address <span className="required-mark">*</span>
            </label>
            <div className="input-with-icon">
              <Mail size={17} className="input-with-icon__left" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                className={`form-control form-control--icon-left ${
                  errors.email ? 'form-control--error' : ''
                }`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="admin@example.com"
                autoComplete="email"
              />
            </div>
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">
              Password <span className="required-mark">*</span>
            </label>
            <div className="input-with-icon">
              <Lock size={17} className="input-with-icon__left" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-control form-control--icon-both ${
                  errors.password ? 'form-control--error' : ''
                }`}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="input-with-icon__right"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            <LogIn size={17} />
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="auth-card__footer">
          {registrationOpen === true && (
            <p>
              No administrator configured yet?{' '}
              <Link to="/register" className="text-link">
                Register initial admin
              </Link>
            </p>
          )}
          {registrationOpen === false && (
            <p className="muted-text">
              Administrator account is active.{' '}
              <Link to="/register" className="text-link">
                Registration status
              </Link>
            </p>
          )}
          {registrationOpen === null && (
            <p>
              First-time setup?{' '}
              <Link to="/register" className="text-link">
                Register admin account
              </Link>
            </p>
          )}
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
