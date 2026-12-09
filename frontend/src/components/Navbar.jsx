import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  UserCog,
  Warehouse,
} from 'lucide-react';
import { getPageMeta, getStockStatus } from '../utils/helpers';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

function getInitials(name) {
  const parts = String(name || 'Admin')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function Navbar({ onOpenMobileSidebar, products = [] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, logout } = useAuth();
  const pageMeta = getPageMeta(location.pathname);

  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const alertProducts = products.filter((item) => {
    const status = getStockStatus(item.quantity);
    return status.key === 'low_stock' || status.key === 'out_of_stock';
  });

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleGlobalSearch = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    toast.info('Signed out successfully.', 'Logout');
    navigate('/login', { replace: true });
  };

  const adminName = user?.name || 'Admin';
  const adminEmail = user?.email || '';
  const adminRole = user?.role || 'ADMIN';

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="navbar__title-group">
          <h1 className="navbar__title">{pageMeta.title}</h1>
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {pageMeta.breadcrumbs.map((crumb, index) => {
              const isLast = index === pageMeta.breadcrumbs.length - 1;
              return (
                <Fragment key={`${crumb.label}-${index}`}>
                  {index > 0 && <ChevronRight size={13} className="breadcrumbs__sep" />}
                  {crumb.to && !isLast ? (
                    <Link to={crumb.to} className="breadcrumbs__link">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="breadcrumbs__current">{crumb.label}</span>
                  )}
                </Fragment>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="navbar__right">
        <form className="navbar__search" onSubmit={handleGlobalSearch} role="search">
          <Search size={16} className="navbar__search-icon" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products across catalog"
          />
        </form>

        <div className="navbar__dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="navbar__icon-btn"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Stock notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={19} />
            {alertProducts.length > 0 && (
              <span className="navbar__badge">
                {alertProducts.length > 99 ? '99+' : alertProducts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="dropdown-panel dropdown-panel--notif">
              <div className="dropdown-panel__header">
                <span>Stock Alerts</span>
                <span className="dropdown-panel__count">{alertProducts.length} items</span>
              </div>

              {alertProducts.length === 0 ? (
                <div className="dropdown-panel__empty">
                  All products have healthy stock levels.
                </div>
              ) : (
                <ul className="notif-list">
                  {alertProducts.slice(0, 6).map((item) => {
                    const status = getStockStatus(item.quantity);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="notif-item"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(`/products/${item.id}`);
                          }}
                        >
                          <span className={`notif-item__icon notif-item__icon--${status.tone}`}>
                            <AlertTriangle size={15} />
                          </span>
                          <span className="notif-item__body">
                            <strong>{item.name}</strong>
                            <small>
                              {status.label} · {item.quantity} unit{item.quantity === 1 ? '' : 's'} left
                            </small>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="dropdown-panel__footer">
                <button
                  type="button"
                  className="dropdown-panel__cta"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/inventory');
                  }}
                >
                  Open Inventory Manager
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="navbar__dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="navbar__profile-btn"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            aria-label="Admin profile menu"
          >
            <span className="navbar__avatar">{getInitials(adminName)}</span>
            <span className="navbar__profile-meta">
              <span className="navbar__profile-name">{adminName}</span>
              <span className="navbar__profile-role">{adminEmail || adminRole}</span>
            </span>
            <ChevronDown size={15} className="navbar__chevron" />
          </button>

          {profileOpen && (
            <div className="dropdown-panel dropdown-panel--profile">
              <div className="dropdown-panel__header dropdown-panel__header--stacked">
                <strong>{adminName}</strong>
                {adminEmail && <small>{adminEmail}</small>}
              </div>

              <div className="dropdown-menu-list">
                <button
                  type="button"
                  className="dropdown-menu-item"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/profile');
                  }}
                >
                  <UserCog size={16} />
                  <span>My Profile</span>
                </button>
                <button
                  type="button"
                  className="dropdown-menu-item"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/products');
                  }}
                >
                  <Package size={16} />
                  <span>Manage Products</span>
                </button>
                <button
                  type="button"
                  className="dropdown-menu-item"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/inventory');
                  }}
                >
                  <Warehouse size={16} />
                  <span>Inventory Control</span>
                </button>
                <div className="dropdown-divider" />
                <div className="dropdown-status-note">
                  <ShieldCheck size={14} />
                  <span>Role: {adminRole} (JWT Active)</span>
                </div>
                <button
                  type="button"
                  className="dropdown-menu-item dropdown-menu-item--danger"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
