import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Boxes,
  CheckCircle2,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Warehouse,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getRegistrationStatus } from '../services/auth';

const CURRENT_YEAR = new Date().getFullYear();

const FEATURES = [
  {
    icon: Package,
    title: 'Product Management',
    description:
      'Create, edit, inspect, search, and organize your complete product catalog with warehouse location tracking.',
  },
  {
    icon: Activity,
    title: 'Inventory Monitoring',
    description:
      'Track stock thresholds automatically across In Stock, Low Stock, and Out of Stock classifications.',
  },
  {
    icon: RefreshCw,
    title: 'Stock Updates',
    description:
      'Increment or decrement item quantities in real time with negative-stock safeguards and instant alerts.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Admin Access',
    description:
      'Protected by Spring Security, BCrypt password hashing, and stateless JWT authentication for admin operations.',
  },
];

export function Home() {
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated, logout } = useAuth();

  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const status = await getRegistrationStatus(controller.signal);
        if (!controller.signal.aborted) {
          setRegistrationOpen(Boolean(status?.registrationOpen));
        }
      } catch {
        if (!controller.signal.aborted) {
          setRegistrationOpen(false);
        }
      }
    })();

    return () => controller.abort();
  }, []);

  const getStartedPath = registrationOpen ? '/register' : '/login';

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    toast.info('Signed out successfully.', 'Logout');
  };

  return (
    <div className="home-page" id="top">
      <header className="home-nav">
        <div className="home-container home-nav__inner">
          <Link to="/" className="home-brand">
            <span className="home-brand__mark">
              <Boxes size={20} />
            </span>
            <span className="home-brand__name">ProductAdmin</span>
          </Link>

          <nav className="home-nav__links" aria-label="Primary navigation">
            <a href="#top" className="home-nav__link">
              Home
            </a>
            <a href="#features" className="home-nav__link">
              Features
            </a>
            <a href="#about" className="home-nav__link">
              About
            </a>
          </nav>

          <div className="home-nav__actions">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => navigate('/dashboard')}
                >
                  <LayoutDashboard size={16} />
                  <span>Dashboard</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => navigate('/login')}
                >
                  <LogIn size={16} />
                  <span>Login</span>
                </button>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => navigate(getStartedPath)}
                >
                  <span>Get Started</span>
                  <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="home-nav__mobile-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="home-mobile-menu">
            <a
              href="#top"
              className="home-mobile-menu__link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </a>
            <a
              href="#features"
              className="home-mobile-menu__link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Features
            </a>
            <a
              href="#about"
              className="home-mobile-menu__link"
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </a>
            <div className="home-mobile-menu__actions">
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    className="btn btn--primary btn--full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/dashboard');
                    }}
                  >
                    <LayoutDashboard size={16} />
                    <span>Dashboard</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--full"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn--primary btn--full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(getStartedPath);
                    }}
                  >
                    <span>Get Started</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    <LogIn size={16} />
                    <span>Login</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="home-hero">
          <div className="home-container home-hero__grid">
            <div className="home-hero__content">
              <div className="home-hero__badge">
                <ShieldCheck size={15} />
                <span>Enterprise Product &amp; Inventory Platform</span>
              </div>

              <h1 className="home-hero__title">
                Manage Your Products. Simplify Your Inventory.
              </h1>

              <p className="home-hero__desc">
                A smarter way to manage products, monitor stock levels, and organize your
                inventory from one centralized dashboard.
              </p>

              <div className="home-hero__cta">
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      className="btn btn--primary home-btn-lg"
                      onClick={() => navigate('/dashboard')}
                    >
                      <LayoutDashboard size={17} />
                      <span>Open Dashboard</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary home-btn-lg"
                      onClick={handleLogout}
                    >
                      <LogOut size={17} />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn--primary home-btn-lg"
                      onClick={() => navigate(getStartedPath)}
                    >
                      <span>Get Started</span>
                      <ArrowRight size={17} />
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary home-btn-lg"
                      onClick={() => navigate('/login')}
                    >
                      <LogIn size={17} />
                      <span>Admin Login</span>
                    </button>
                  </>
                )}
              </div>

              <div className="home-hero__highlights">
                <span>
                  <CheckCircle2 size={15} />
                  <span>Role-protected JWT access</span>
                </span>
                <span>
                  <CheckCircle2 size={15} />
                  <span>Real-time MySQL persistence</span>
                </span>
                <span>
                  <CheckCircle2 size={15} />
                  <span>Low-stock threshold alerts</span>
                </span>
              </div>
            </div>

            <div className="home-preview" aria-label="Workspace interface preview">
              <div className="home-preview__shell">
                <div className="home-preview__sidebar">
                  <div className="home-preview__brand-dot" />
                  <div className="home-preview__nav-pill home-preview__nav-pill--active" />
                  <div className="home-preview__nav-pill" />
                  <div className="home-preview__nav-pill" />
                  <div className="home-preview__nav-pill" />
                </div>

                <div className="home-preview__main">
                  <div className="home-preview__topbar">
                    <span className="home-preview__topbar-title">Admin Console Workspace</span>
                    <span className="home-preview__status-pill">
                      <Lock size={11} />
                      <span>JWT Protected</span>
                    </span>
                  </div>

                  <div className="home-preview__modules">
                    <div className="home-preview__module-card">
                      <Package size={16} className="home-preview__icon--blue" />
                      <div>
                        <strong>Product Catalog</strong>
                        <span>Create, edit &amp; search records</span>
                      </div>
                    </div>

                    <div className="home-preview__module-card">
                      <Warehouse size={16} className="home-preview__icon--navy" />
                      <div>
                        <strong>Warehouse Stock</strong>
                        <span>Increment &amp; decrement control</span>
                      </div>
                    </div>
                  </div>

                  <div className="home-preview__table">
                    <div className="home-preview__table-head">
                      <span>Workflow Modules</span>
                      <span>Status Threshold</span>
                    </div>
                    <div className="home-preview__table-row">
                      <span>Healthy Stock Level</span>
                      <span className="preview-tag preview-tag--success">Qty &gt; 5</span>
                    </div>
                    <div className="home-preview__table-row">
                      <span>Low Stock Warning</span>
                      <span className="preview-tag preview-tag--warning">Qty 1 – 5</span>
                    </div>
                    <div className="home-preview__table-row">
                      <span>Out of Stock Alert</span>
                      <span className="preview-tag preview-tag--danger">Qty = 0</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="home-section home-section--muted" id="features">
          <div className="home-container">
            <div className="home-section__header">
              <span className="home-section__eyebrow">Capabilities</span>
              <h2 className="home-section__title">Everything needed for clean stock operations</h2>
              <p className="home-section__subtitle">
                Built around a unified Spring Boot API and React admin interface for reliable daily
                inventory management.
              </p>
            </div>

            <div className="home-features-grid">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.title} className="home-feature-card">
                    <div className="home-feature-card__icon">
                      <Icon size={22} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="home-section" id="about">
          <div className="home-container home-about__grid">
            <div className="home-about__content">
              <span className="home-section__eyebrow">About ProductAdmin</span>
              <h2 className="home-section__title">
                Centralized inventory control built for operational clarity
              </h2>
              <p className="home-about__text">
                ProductAdmin eliminates spreadsheet guesswork by giving administrators a single,
                authoritative workspace backed by MySQL and Spring Data JPA. Every stock adjustment,
                product update, and warehouse location change is persisted immediately and reflected
                across dashboard metrics and alerts.
              </p>
              <p className="home-about__text">
                With strict single-admin onboarding, BCrypt credential hashing, and stateless JWT
                authorization, operational data remains protected while day-to-day catalog updates
                stay fast and predictable.
              </p>
            </div>

            <div className="home-about__cards">
              <div className="home-benefit-item">
                <SlidersHorizontal size={19} />
                <div>
                  <strong>Consistent Stock Thresholds</strong>
                  <p>
                    Unified classification surfaces low-stock and out-of-stock items before
                    fulfillment delays happen.
                  </p>
                </div>
              </div>
              <div className="home-benefit-item">
                <Lock size={19} />
                <div>
                  <strong>Admin-Only API Security</strong>
                  <p>
                    Every product mutation and profile setting is guarded by Spring Security and
                    verified JWT bearer tokens.
                  </p>
                </div>
              </div>
              <div className="home-benefit-item">
                <Boxes size={19} />
                <div>
                  <strong>Direct Warehouse Visibility</strong>
                  <p>
                    Filter, sort, and inspect stock across locations from desktop or mobile devices.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-container home-footer__inner">
          <div className="home-footer__brand">
            <Link to="/" className="home-brand">
              <span className="home-brand__mark">
                <Boxes size={18} />
              </span>
              <span className="home-brand__name home-brand__name--light">ProductAdmin</span>
            </Link>
            <p>Centralized product catalog and inventory management system.</p>
          </div>

          <div className="home-footer__links">
            <a href="#top">Home</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
            {isAuthenticated ? (
              <Link to="/dashboard">Dashboard</Link>
            ) : (
              <Link to="/login">Admin Login</Link>
            )}
          </div>
        </div>

        <div className="home-container home-footer__bottom">
          <span>&copy; {CURRENT_YEAR} ProductAdmin. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
