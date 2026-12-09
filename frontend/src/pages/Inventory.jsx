import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Boxes,
  Eye,
  MapPin,
  Minus,
  Package,
  PackageOpen,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { decrementProductQuantity, incrementProductQuantity } from '../services/api';
import {
  LOW_STOCK_THRESHOLD,
  calculateProductStats,
  formatNumber,
  getStockStatus,
  sortProducts,
} from '../utils/helpers';
import { SearchBar } from '../components/SearchBar';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';

const FILTER_TABS = [
  { key: 'all', label: 'All Products' },
  { key: 'in_stock', label: 'In Stock' },
  { key: 'low_stock', label: 'Low Stock' },
  { key: 'out_of_stock', label: 'Out of Stock' },
];

export function Inventory() {
  const navigate = useNavigate();
  const toast = useToast();
  const outletContext = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const { products, loading, error, refreshProducts } = useProducts();

  const searchQuery = searchParams.get('search') || '';
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');
  const [updatingIds, setUpdatingIds] = useState(() => new Set());

  const stats = useMemo(() => calculateProductStats(products), [products]);

  const lowStockProducts = useMemo(
    () =>
      sortProducts(
        products.filter((item) => getStockStatus(item.quantity).key === 'low_stock'),
        'quantity',
        'asc'
      ),
    [products]
  );

  const outOfStockProducts = useMemo(
    () =>
      sortProducts(
        products.filter((item) => getStockStatus(item.quantity).key === 'out_of_stock'),
        'name',
        'asc'
      ),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((item) => {
      const matchesSearch =
        !query ||
        String(item.name || '').toLowerCase().includes(query) ||
        String(item.address || '').toLowerCase().includes(query) ||
        String(item.id).includes(query);

      if (!matchesSearch) return false;
      if (statusFilter === 'all') return true;
      return getStockStatus(item.quantity).key === statusFilter;
    });

    return sortProducts(filtered, 'quantity', sortOrder);
  }, [products, searchQuery, statusFilter, sortOrder]);

  const setRowUpdating = (id, active) => {
    setUpdatingIds((prev) => {
      const next = new Set(prev);
      if (active) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleSearchChange = (value) => {
    if (value) {
      setSearchParams({ search: value }, { replace: true });
    } else if (searchParams.has('search')) {
      setSearchParams({}, { replace: true });
    }
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSortOrder('asc');
    if (searchParams.has('search')) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleRefresh = async () => {
    await refreshProducts();
    outletContext?.refreshNavbarProducts?.();
  };

  const handleIncrement = async (product) => {
    setRowUpdating(product.id, true);
    try {
      const updated = await incrementProductQuantity(product.id);
      await refreshProducts();
      outletContext?.refreshNavbarProducts?.();
      toast.success(
        `${updated.name} quantity increased to ${updated.quantity}.`,
        'Stock Increased'
      );
    } catch (err) {
      toast.error(err?.message || 'Failed to increase quantity.');
    } finally {
      setRowUpdating(product.id, false);
    }
  };

  const handleDecrement = async (product) => {
    if (Number(product.quantity) <= 0) {
      toast.warning('Quantity cannot be less than 0.', 'Minimum Reached');
      return;
    }

    setRowUpdating(product.id, true);
    try {
      const updated = await decrementProductQuantity(product.id);
      await refreshProducts();
      outletContext?.refreshNavbarProducts?.();
      toast.success(
        `${updated.name} quantity decreased to ${updated.quantity}.`,
        'Stock Decreased'
      );
    } catch (err) {
      toast.error(err?.message || 'Failed to decrease quantity.');
    } finally {
      setRowUpdating(product.id, false);
    }
  };

  const toggleQuantitySort = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== 'all';

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2 className="page-header__title">Inventory Management</h2>
          <p className="page-header__subtitle">
            Monitor stock thresholds, resolve shortages, and adjust unit quantities in real time.
          </p>
        </div>

        <div className="page-header__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate('/add-product')}
          >
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <section className="stats-grid" aria-label="Inventory summary">
        <StatCard
          title="Total Products"
          value={loading ? '—' : formatNumber(stats.totalProducts)}
          subtitle="Tracked catalog items"
          icon={Package}
          tone="primary"
          actionLabel="All items"
          onAction={() => setStatusFilter('all')}
        />
        <StatCard
          title="Total Stock Quantity"
          value={loading ? '—' : formatNumber(stats.totalStock)}
          subtitle="Combined units in stock"
          icon={Boxes}
          tone="success"
          actionLabel="In stock"
          onAction={() => setStatusFilter('in_stock')}
        />
        <StatCard
          title="Low Stock Products"
          value={loading ? '—' : formatNumber(stats.lowStockCount)}
          subtitle={`Quantity between 1 and ${LOW_STOCK_THRESHOLD}`}
          icon={AlertTriangle}
          tone="warning"
          actionLabel="Filter low"
          onAction={() => setStatusFilter('low_stock')}
        />
        <StatCard
          title="Out of Stock Products"
          value={loading ? '—' : formatNumber(stats.outOfStockCount)}
          subtitle="Quantity equals 0"
          icon={AlertOctagon}
          tone="danger"
          actionLabel="Filter empty"
          onAction={() => setStatusFilter('out_of_stock')}
        />
      </section>

      {error && (
        <div className="alert alert--danger" role="alert">
          <AlertCircle size={18} className="alert__icon" />
          <div className="alert__body">
            <strong>Failed to load inventory</strong>
            <p>{error}</p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={handleRefresh}>
            Retry
          </button>
        </div>
      )}

      {!loading && (lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="inventory-alerts-grid">
          {lowStockProducts.length > 0 && (
            <section className="card inventory-alert-card inventory-alert-card--warning">
              <div className="card__header">
                <div className="card__title-with-icon">
                  <span className="inventory-alert-icon inventory-alert-icon--warning">
                    <AlertTriangle size={18} />
                  </span>
                  <div>
                    <h3 className="card__title">
                      Low Stock Warning ({lowStockProducts.length})
                    </h3>
                    <p className="card__subtitle">
                      Products with quantity between 1 and {LOW_STOCK_THRESHOLD}
                    </p>
                  </div>
                </div>
              </div>
              <div className="card__body">
                <ul className="inventory-alert-list">
                  {lowStockProducts.map((item) => (
                    <li key={item.id} className="inventory-alert-item">
                      <div className="inventory-alert-item__meta">
                        <strong>{item.name}</strong>
                        <span>
                          #{item.id} · {item.address || 'No address'} ·{' '}
                          <b>{item.quantity}</b> left
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => navigate(`/products/edit/${item.id}`)}
                      >
                        <Pencil size={14} />
                        <span>Edit</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {outOfStockProducts.length > 0 && (
            <section className="card inventory-alert-card inventory-alert-card--danger">
              <div className="card__header">
                <div className="card__title-with-icon">
                  <span className="inventory-alert-icon inventory-alert-icon--danger">
                    <AlertOctagon size={18} />
                  </span>
                  <div>
                    <h3 className="card__title">
                      Out of Stock Alert ({outOfStockProducts.length})
                    </h3>
                    <p className="card__subtitle">
                      Products currently at 0 units needing restock
                    </p>
                  </div>
                </div>
              </div>
              <div className="card__body">
                <ul className="inventory-alert-list">
                  {outOfStockProducts.map((item) => (
                    <li key={item.id} className="inventory-alert-item">
                      <div className="inventory-alert-item__meta">
                        <strong>{item.name}</strong>
                        <span>
                          #{item.id} · {item.address || 'No address'} · <b>0</b> units
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => navigate(`/products/edit/${item.id}`)}
                      >
                        <Pencil size={14} />
                        <span>Edit</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>
      )}

      <section className="card">
        <div className="toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Stock status filters">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                className={`filter-tab ${statusFilter === tab.key ? 'filter-tab--active' : ''}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="toolbar__controls toolbar__controls--stretch">
            <SearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search by product name..."
              ariaLabel="Search inventory products by name"
              className="toolbar__search"
            />

            <select
              className="form-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort inventory by quantity"
            >
              <option value="asc">Quantity: Low to High</option>
              <option value="desc">Quantity: High to Low</option>
            </select>

            {hasActiveFilters && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {loading && products.length === 0 ? (
          <div className="state-box">
            <div className="spinner" aria-hidden="true" />
            <p className="state-box__title">Loading inventory...</p>
            <p className="state-box__desc">Fetching current product stock quantities.</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="state-box">
            <div className="state-box__icon">
              <PackageOpen size={28} />
            </div>
            <p className="state-box__title">
              {hasActiveFilters ? 'No matching products' : 'No products available'}
            </p>
            <p className="state-box__desc">
              {hasActiveFilters
                ? 'No products matched your current search or stock status filter.'
                : 'Add products first to monitor and adjust inventory levels here.'}
            </p>
            <div className="state-box__action">
              {hasActiveFilters ? (
                <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                  <RotateCcw size={15} />
                  <span>Clear Filters</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => navigate('/add-product')}
                >
                  <Plus size={16} />
                  <span>Add Product</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Product Name</th>
                  <th>Warehouse Address</th>
                  <th className="text-right">
                    <button
                      type="button"
                      className="table-sort-btn table-sort-btn--right"
                      onClick={toggleQuantitySort}
                    >
                      <span>Current Quantity</span>
                      {sortOrder === 'asc' ? (
                        <ArrowUp size={14} className="sort-icon sort-icon--active" />
                      ) : sortOrder === 'desc' ? (
                        <ArrowDown size={14} className="sort-icon sort-icon--active" />
                      ) : (
                        <ArrowUpDown size={14} className="sort-icon sort-icon--idle" />
                      )}
                    </button>
                  </th>
                  <th>Stock Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product.quantity);
                  const isUpdating = updatingIds.has(product.id);
                  const isAtZero = Number(product.quantity) <= 0;

                  return (
                    <tr
                      key={product.id}
                      className={
                        status.key !== 'in_stock' ? `inventory-row--${status.tone}` : ''
                      }
                    >
                      <td className="cell-id">#{product.id}</td>
                      <td>
                        <div className="inventory-name-cell">
                          <Link to={`/products/${product.id}`} className="table-link-btn">
                            {product.name}
                          </Link>
                        </div>
                      </td>
                      <td>
                        <span className="cell-address">
                          <MapPin size={14} aria-hidden="true" />
                          <span>{product.address || 'Not specified'}</span>
                        </span>
                      </td>
                      <td className="text-right cell-qty">
                        {formatNumber(product.quantity)}
                      </td>
                      <td>
                        <StatusBadge quantity={product.quantity} />
                      </td>
                      <td className="text-right">
                        <div className="inventory-actions">
                          <div
                            className="qty-stepper"
                            role="group"
                            aria-label={`Adjust stock for ${product.name}`}
                          >
                            <button
                              type="button"
                              className="qty-stepper__btn qty-stepper__btn--minus"
                              onClick={() => handleDecrement(product)}
                              disabled={isAtZero || isUpdating}
                              title={
                                isAtZero
                                  ? 'Cannot decrease below 0'
                                  : `Decrease ${product.name} quantity by 1`
                              }
                              aria-label={`Decrease quantity for ${product.name}`}
                            >
                              <Minus size={15} />
                            </button>

                            <span className="qty-stepper__value">
                              {isUpdating ? '...' : product.quantity}
                            </span>

                            <button
                              type="button"
                              className="qty-stepper__btn qty-stepper__btn--plus"
                              onClick={() => handleIncrement(product)}
                              disabled={isUpdating}
                              title={`Increase ${product.name} quantity by 1`}
                              aria-label={`Increase quantity for ${product.name}`}
                            >
                              <Plus size={15} />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="icon-btn icon-btn--neutral"
                            onClick={() => navigate(`/products/${product.id}`)}
                            title="View product"
                            aria-label={`View ${product.name}`}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            className="icon-btn icon-btn--primary"
                            onClick={() => navigate(`/products/edit/${product.id}`)}
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
