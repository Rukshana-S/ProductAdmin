import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Package,
  PlusSquare,
  UserCog,
  Warehouse,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/products', icon: Package, matchPrefix: '/products' },
  { label: 'Add Product', to: '/add-product', icon: PlusSquare },
  { label: 'Inventory', to: '/inventory', icon: Warehouse },
  { label: 'My Profile', to: '/profile', icon: UserCog },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    onCloseMobile();
    toast.info('Signed out successfully.', 'Logout');
    navigate('/login', { replace: true });
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${
          mobileOpen ? 'sidebar--mobile-open' : ''
        }`}
        aria-label="Sidebar Navigation"
      >
        <div className="sidebar__brand">
          <NavLink to="/dashboard" className="sidebar__logo" onClick={onCloseMobile}>
            <span className="sidebar__logo-mark">
              <Boxes size={20} />
            </span>
            {!collapsed && (
              <span className="sidebar__logo-text">
                <strong>ProductAdmin</strong>
                <small>Inventory Suite</small>
              </span>
            )}
          </NavLink>

          <button
            type="button"
            className="sidebar__mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>

          <button
            type="button"
            className="sidebar__collapse-btn"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="sidebar__nav">
          {!collapsed && <div className="sidebar__section-label">Navigation</div>}
          <ul className="sidebar__menu">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isPrefixActive =
                item.matchPrefix && location.pathname.startsWith(item.matchPrefix);

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `sidebar__link ${isActive || isPrefixActive ? 'sidebar__link--active' : ''}`
                    }
                  >
                    <Icon size={19} className="sidebar__link-icon" />
                    {!collapsed && <span className="sidebar__link-label">{item.label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__footer">
          <button
            type="button"
            className="sidebar__logout-btn"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={19} className="sidebar__link-icon" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
