import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Boxes,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldAlert,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getRegistrationStatus } from '../services/auth';
import { validateEmail } from '../utils/helpers';

export function Register() {
  const navigate = useNavigate();
  const toast = useToast();
  const { register, isAuthenticated, loading: authLoading } = useAuth();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const status = await getRegistrationStatus(controller.signal);
        if (!controller.signal.aborted) {
          setRegistrationOpen(Boolean(status?.registrationOpen));
          setStatusMessage(status?.message || '');
          setStatusError('');
        }
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setStatusError(err?.message || 'Unable to verify registration availability.');
      } finally {
        if (!controller.signal.aborted) {
          setCheckingStatus(false);
        }
      }
    })();

    return () => controller.abort();
  }, []);

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    } else if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!validateEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await register({
        name: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      const successMsg =
        response?.message || 'Admin account registered successfully. Redirecting to login...';
      setSubmitSuccess(successMsg);
      toast.success(successMsg, 'Admin Registered');
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 900);
    } catch (err) {
      const msg = err?.message || 'Registration failed.';
      setSubmitError(msg);
      if (err?.status === 403) {
        setRegistrationOpen(false);
        setStatusMessage(msg);
      }
      toast.error(msg, 'Registration Failed');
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
          <h1>Initial Admin Setup</h1>
          <p>Register the single administrator account for this workspace.</p>
        </div>

        {checkingStatus ? (
          <div className="state-box state-box--compact">
            <div className="spinner" aria-hidden="true" />
            <p className="state-box__title">Checking registration status...</p>
          </div>
        ) : statusError ? (
          <div className="alert alert--danger" role="alert">
            <AlertCircle size={18} className="alert__icon" />
            <div>
              <strong>Connection Error</strong>
              <p>{statusError}</p>
            </div>
          </div>
        ) : !registrationOpen ? (
          <div className="auth-closed-box">
            <div className="alert alert--info" role="status">
              <ShieldAlert size={18} className="alert__icon" />
              <div>
                <strong>Admin Registration Closed</strong>
                <p>
                  {statusMessage ||
                    'An administrator account has already been created. Public admin registration is disabled for security.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => navigate('/login')}
            >
              <LogIn size={17} />
              <span>Go to Sign In</span>
            </button>
          </div>
        ) : (
          <>
            {submitError && (
              <div className="alert alert--danger" role="alert">
                <AlertCircle size={18} className="alert__icon" />
                <div>
                  <strong>Registration Failed</strong>
                  <p>{submitError}</p>
                </div>
              </div>
            )}

            {submitSuccess && (
              <div className="alert alert--success" role="status">
                <CheckCircle2 size={18} className="alert__icon" />
                <div>
                  <strong>Registration Complete</strong>
                  <p>{submitSuccess}</p>
                </div>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="reg-fullname" className="form-label">
                  Full Name <span className="required-mark">*</span>
                </label>
                <div className="input-with-icon">
                  <User size={17} className="input-with-icon__left" aria-hidden="true" />
                  <input
                    id="reg-fullname"
                    type="text"
                    className={`form-control form-control--icon-left ${
                      errors.fullName ? 'form-control--error' : ''
                    }`}
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Admin"
                    autoComplete="name"
                  />
                </div>
                {errors.fullName && <p className="form-error">{errors.fullName}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-email" className="form-label">
                  Email Address <span className="required-mark">*</span>
                </label>
                <div className="input-with-icon">
                  <Mail size={17} className="input-with-icon__left" aria-hidden="true" />
                  <input
                    id="reg-email"
                    type="email"
                    className={`form-control form-control--icon-left ${
                      errors.email ? 'form-control--error' : ''
                    }`}
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="admin@example.com"
                    autoComplete="email"
                  />
                </div>
                {errors.email && <p className="form-error">{errors.email}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password <span className="required-mark">*</span>
                </label>
                <div className="input-with-icon">
                  <Lock size={17} className="input-with-icon__left" aria-hidden="true" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-control form-control--icon-both ${
                      errors.password ? 'form-control--error' : ''
                    }`}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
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

              <div className="form-group">
                <label htmlFor="reg-confirm-password" className="form-label">
                  Confirm Password <span className="required-mark">*</span>
                </label>
                <div className="input-with-icon">
                  <Lock size={17} className="input-with-icon__left" aria-hidden="true" />
                  <input
                    id="reg-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    className={`form-control form-control--icon-both ${
                      errors.confirmPassword ? 'form-control--error' : ''
                    }`}
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-with-icon__right"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
              </div>

              <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
                <UserPlus size={17} />
                <span>{submitting ? 'Creating Admin...' : 'Register Admin Account'}</span>
              </button>
            </form>
          </>
        )}

        <div className="auth-card__footer">
          <p>
            Already registered?{' '}
            <Link to="/login" className="text-link">
              Sign in
            </Link>
          </p>
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
