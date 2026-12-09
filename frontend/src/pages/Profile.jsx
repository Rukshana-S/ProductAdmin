import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Pencil,
  Save,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate, validateEmail } from '../utils/helpers';

export function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
  const toast = useToast();

  const [editingProfile, setEditingProfile] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSubmitError, setProfileSubmitError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSubmitError, setPasswordSubmitError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const startEditProfile = () => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setProfileErrors({});
    setProfileSubmitError('');
    setEditingProfile(true);
  };

  const cancelEditProfile = () => {
    setEditingProfile(false);
    setProfileErrors({});
    setProfileSubmitError('');
  };

  const validateProfile = () => {
    const next = {};
    if (!name.trim()) {
      next.name = 'Name is required.';
    } else if (name.trim().length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }

    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!validateEmail(email)) {
      next.email = 'Please enter a valid email address.';
    }

    setProfileErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileSubmitError('');

    if (!validateProfile()) {
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await updateProfile({
        name: name.trim(),
        email: email.trim(),
      });
      setEditingProfile(false);
      toast.success(
        `Profile updated for ${updated.name} (${updated.email}).`,
        'Profile Saved'
      );
    } catch (err) {
      const msg = err?.message || 'Unable to update profile.';
      setProfileSubmitError(msg);
      toast.error(msg, 'Update Failed');
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePasswordField = (field, value) => {
    setPasswordForm((prev) => ({ ...prev, [field]: value }));
    if (passwordErrors[field]) {
      setPasswordErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validatePasswordForm = () => {
    const next = {};
    if (!passwordForm.currentPassword) {
      next.currentPassword = 'Current password is required.';
    }

    if (!passwordForm.newPassword) {
      next.newPassword = 'New password is required.';
    } else if (passwordForm.newPassword.length < 8) {
      next.newPassword = 'New password must be at least 8 characters.';
    }

    if (!passwordForm.confirmPassword) {
      next.confirmPassword = 'Please confirm your new password.';
    } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setPasswordErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordSubmitError('');

    if (!validatePasswordForm()) {
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      toast.success(res?.message || 'Password updated successfully.', 'Password Changed');
    } catch (err) {
      const msg = err?.message || 'Failed to update password.';
      setPasswordSubmitError(msg);
      toast.error(msg, 'Password Update Failed');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2 className="page-header__title">My Profile</h2>
          <p className="page-header__subtitle">
            Manage your administrator account details and security credentials.
          </p>
        </div>

        {!editingProfile && (
          <div className="page-header__actions">
            <button type="button" className="btn btn--primary" onClick={startEditProfile}>
              <Pencil size={16} />
              <span>Edit Profile</span>
            </button>
          </div>
        )}
      </div>

      <div className="profile-grid">
        <section className="card">
          <div className="card__header">
            <div className="card__title-with-icon">
              <span className="card__badge-icon">
                <User size={18} />
              </span>
              <div>
                <h3 className="card__title">Administrator Information</h3>
                <p className="card__subtitle">Account identity and role permissions</p>
              </div>
            </div>
            <span className="status-badge status-badge--success">
              <span className="status-badge__dot" aria-hidden="true" />
              {user?.role || 'ADMIN'}
            </span>
          </div>

          <div className="card__body">
            {editingProfile ? (
              <form className="form-stack" onSubmit={handleProfileSubmit} noValidate>
                {profileSubmitError && (
                  <div className="alert alert--danger" role="alert">
                    <AlertCircle size={18} className="alert__icon" />
                    <div>
                      <strong>Profile Update Failed</strong>
                      <p>{profileSubmitError}</p>
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="profile-name" className="form-label">
                    Full Name <span className="required-mark">*</span>
                  </label>
                  <div className="input-with-icon">
                    <User size={17} className="input-with-icon__left" aria-hidden="true" />
                    <input
                      id="profile-name"
                      type="text"
                      className={`form-control form-control--icon-left ${
                        profileErrors.name ? 'form-control--error' : ''
                      }`}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (profileErrors.name) {
                          setProfileErrors((prev) => ({ ...prev, name: '' }));
                        }
                      }}
                      placeholder="Admin Name"
                      maxLength={120}
                    />
                  </div>
                  {profileErrors.name && <p className="form-error">{profileErrors.name}</p>}
                </div>

                <div className="form-group">
                  <label htmlFor="profile-email" className="form-label">
                    Email Address <span className="required-mark">*</span>
                  </label>
                  <div className="input-with-icon">
                    <Mail size={17} className="input-with-icon__left" aria-hidden="true" />
                    <input
                      id="profile-email"
                      type="email"
                      className={`form-control form-control--icon-left ${
                        profileErrors.email ? 'form-control--error' : ''
                      }`}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (profileErrors.email) {
                          setProfileErrors((prev) => ({ ...prev, email: '' }));
                        }
                      }}
                      placeholder="admin@example.com"
                      maxLength={180}
                    />
                  </div>
                  {profileErrors.email && <p className="form-error">{profileErrors.email}</p>}
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={cancelEditProfile}
                    disabled={savingProfile}
                  >
                    <X size={16} />
                    <span>Cancel</span>
                  </button>
                  <button type="submit" className="btn btn--primary" disabled={savingProfile}>
                    <Save size={16} />
                    <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="detail-fields">
                <div className="detail-field">
                  <div className="detail-field__label">
                    <User size={15} />
                    <span>Admin Name</span>
                  </div>
                  <div className="detail-field__value">{user?.name || 'Admin'}</div>
                </div>

                <div className="detail-field">
                  <div className="detail-field__label">
                    <Mail size={15} />
                    <span>Email Address</span>
                  </div>
                  <div className="detail-field__value">{user?.email || 'Not available'}</div>
                </div>

                <div className="detail-field">
                  <div className="detail-field__label">
                    <ShieldCheck size={15} />
                    <span>Account Role</span>
                  </div>
                  <div className="detail-field__value">{user?.role || 'ADMIN'}</div>
                </div>

                <div className="detail-field">
                  <div className="detail-field__label">
                    <Calendar size={15} />
                    <span>Account Created</span>
                  </div>
                  <div className="detail-field__value">{formatDate(user?.createdAt)}</div>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card__header">
            <div className="card__title-with-icon">
              <span className="card__badge-icon">
                <KeyRound size={18} />
              </span>
              <div>
                <h3 className="card__title">Change Password</h3>
                <p className="card__subtitle">Verify your current password to set a new one</p>
              </div>
            </div>
          </div>

          <form className="card__body form-stack" onSubmit={handlePasswordSubmit} noValidate>
            {passwordSubmitError && (
              <div className="alert alert--danger" role="alert">
                <AlertCircle size={18} className="alert__icon" />
                <div>
                  <strong>Password Change Failed</strong>
                  <p>{passwordSubmitError}</p>
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="current-password" className="form-label">
                Current Password <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <Lock size={17} className="input-with-icon__left" aria-hidden="true" />
                <input
                  id="current-password"
                  type={showCurrent ? 'text' : 'password'}
                  className={`form-control form-control--icon-both ${
                    passwordErrors.currentPassword ? 'form-control--error' : ''
                  }`}
                  value={passwordForm.currentPassword}
                  onChange={(e) => updatePasswordField('currentPassword', e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-with-icon__right"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                >
                  {showCurrent ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {passwordErrors.currentPassword && (
                <p className="form-error">{passwordErrors.currentPassword}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="new-password" className="form-label">
                New Password <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <Lock size={17} className="input-with-icon__left" aria-hidden="true" />
                <input
                  id="new-password"
                  type={showNew ? 'text' : 'password'}
                  className={`form-control form-control--icon-both ${
                    passwordErrors.newPassword ? 'form-control--error' : ''
                  }`}
                  value={passwordForm.newPassword}
                  onChange={(e) => updatePasswordField('newPassword', e.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="input-with-icon__right"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                >
                  {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {passwordErrors.newPassword && (
                <p className="form-error">{passwordErrors.newPassword}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirm-new-password" className="form-label">
                Confirm New Password <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <Lock size={17} className="input-with-icon__left" aria-hidden="true" />
                <input
                  id="confirm-new-password"
                  type={showConfirm ? 'text' : 'password'}
                  className={`form-control form-control--icon-both ${
                    passwordErrors.confirmPassword ? 'form-control--error' : ''
                  }`}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => updatePasswordField('confirmPassword', e.target.value)}
                  placeholder="Re-enter new password"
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
              {passwordErrors.confirmPassword && (
                <p className="form-error">{passwordErrors.confirmPassword}</p>
              )}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn--primary" disabled={savingPassword}>
                <KeyRound size={16} />
                <span>{savingPassword ? 'Updating Password...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
