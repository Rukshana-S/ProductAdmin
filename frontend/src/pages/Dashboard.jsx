import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Boxes,
  Layers,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Warehouse,
} from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { deleteProduct } from '../services/api';
import {
  LOW_STOCK_THRESHOLD,
  calculateProductStats,
  formatNumber,
  getStockStatus,
  sortProducts,
} from '../utils/helpers';
import { StatCard } from '../components/StatCard';
import { ProductTable } from '../components/ProductTable';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

export function Dashboard() {
  const navigate = useNavigate();
  const toast = useToast();
  const outletContext = useOutletContext();
  const { products, loading, error, refreshProducts } = useProducts();

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => calculateProductStats(products), [products]);

  const recentProducts = useMemo(
    () => sortProducts(products, 'id', 'desc').slice(0, 5),
    [products]
  );

  const lowStockAlerts = useMemo(
    () =>
      sortProducts(
        products.filter((item) => Number(item.quantity) <= LOW_STOCK_THRESHOLD),
        'quantity',
        'asc'
      ).slice(0, 6),
    [products]
  );

  const handleRefresh = async () => {
    await refreshProducts();
    outletContext?.refreshNavbarProducts?.();
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(productToDelete.id);
      toast.success(`"${productToDelete.name}" was deleted.`, 'Product Deleted');
      setProductToDelete(null);
      await handleRefresh();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  const pct = (count) =>
    stats.totalProducts > 0 ? Math.round((count / stats.totalProducts) * 100) : 0;

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2 className="page-header__title">Overview</h2>
          <p className="page-header__subtitle">
            Live product catalog metrics and inventory alerts from Spring Boot API.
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
            className="btn btn--secondary"
            onClick={() => navigate('/inventory')}
          >
            <Warehouse size={16} />
            <span>Inventory</span>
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

      {error && (
        <div className="alert alert--danger" role="alert">
          <AlertCircle size={18} className="alert__icon" />
          <div className="alert__body">
            <strong>Unable to load dashboard data</strong>
            <p>{error}</p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={handleRefresh}>
            Retry
          </button>
        </div>
      )}

      <section className="stats-grid" aria-label="Product statistics">
        <StatCard
          title="Total Products"
          value={loading ? '—' : formatNumber(stats.totalProducts)}
          subtitle="Active items in database"
          icon={Package}
          tone="primary"
          actionLabel="View all"
          onAction={() => navigate('/products')}
        />
        <StatCard
          title="Total Stock"
          value={loading ? '—' : formatNumber(stats.totalStock)}
          subtitle="Total units across all items"
          icon={Boxes}
          tone="success"
          actionLabel="Adjust stock"
          onAction={() => navigate('/inventory')}
        />
        <StatCard
          title="Low Stock Products"
          value={loading ? '—' : formatNumber(stats.attentionCount)}
          subtitle={`${stats.lowStockCount} low (1–${LOW_STOCK_THRESHOLD}) · ${stats.outOfStockCount} out of stock`}
          icon={AlertTriangle}
          tone="warning"
          actionLabel="Restock"
          onAction={() => navigate('/inventory')}
        />
        <StatCard
          title="Warehouse Locations"
          value={loading ? '—' : formatNumber(stats.uniqueLocations)}
          subtitle="Distinct addresses (no price field in API)"
          icon={MapPin}
          tone="info"
          actionLabel="Add item"
          onAction={() => navigate('/add-product')}
        />
      </section>

      <div className="dashboard-grid">
        <section className="card dashboard-grid__main">
          <div className="card__header">
            <div>
              <h3 className="card__title">Recent Products</h3>
              <p className="card__subtitle">Latest additions ordered by Product ID</p>
            </div>
            <Link to="/products" className="btn btn--ghost btn--sm">
              <span>All Products</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <ProductTable
            products={recentProducts}
            loading={loading}
            compact
            onView={(product) => navigate(`/products/${product.id}`)}
            onEdit={(product) => navigate(`/products/edit/${product.id}`)}
            onDelete={(product) => setProductToDelete(product)}
            emptyTitle="No products in catalog yet"
            emptyDescription="Create your first product to see recent activity and stock metrics."
            emptyAction={
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => navigate('/add-product')}
              >
                <Plus size={16} />
                <span>Add Product</span>
              </button>
            }
          />
        </section>

        <div className="dashboard-grid__side">
          <section className="card">
            <div className="card__header">
              <div>
                <h3 className="card__title">Stock Overview</h3>
                <p className="card__subtitle">Distribution across stock thresholds</p>
              </div>
              <Layers size={18} className="card__header-icon" />
            </div>

            <div className="card__body">
              <div className="stock-meter-list">
                <div className="stock-meter">
                  <div className="stock-meter__row">
                    <span>In Stock (&gt; {LOW_STOCK_THRESHOLD})</span>
                    <strong>
                      {formatNumber(stats.inStockCount)} ({pct(stats.inStockCount)}%)
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill progress-fill--success"
                      style={{ width: `${pct(stats.inStockCount)}%` }}
                    />
                  </div>
                </div>

                <div className="stock-meter">
                  <div className="stock-meter__row">
                    <span>Low Stock (1–{LOW_STOCK_THRESHOLD})</span>
                    <strong>
                      {formatNumber(stats.lowStockCount)} ({pct(stats.lowStockCount)}%)
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill progress-fill--warning"
                      style={{ width: `${pct(stats.lowStockCount)}%` }}
                    />
                  </div>
                </div>

                <div className="stock-meter">
                  <div className="stock-meter__row">
                    <span>Out of Stock (0)</span>
                    <strong>
                      {formatNumber(stats.outOfStockCount)} ({pct(stats.outOfStockCount)}%)
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill progress-fill--danger"
                      style={{ width: `${pct(stats.outOfStockCount)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="quick-actions-grid">
                <button
                  type="button"
                  className="quick-action-btn"
                  onClick={() => navigate('/add-product')}
                >
                  <Plus size={16} />
                  <span>Add Product</span>
                </button>
                <button
                  type="button"
                  className="quick-action-btn"
                  onClick={() => navigate('/inventory')}
                >
                  <Warehouse size={16} />
                  <span>Update Stock</span>
                </button>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card__header">
              <div>
                <h3 className="card__title">Low Stock Alerts</h3>
                <p className="card__subtitle">
                  Items at or below {LOW_STOCK_THRESHOLD} units
                </p>
              </div>
              <Link to="/inventory" className="btn btn--ghost btn--sm">
                <span>Restock</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="card__body">
              {loading ? (
                <p className="muted-text">Checking inventory levels...</p>
              ) : lowStockAlerts.length === 0 ? (
                <div className="inline-empty">
                  <p>No low-stock alerts. All products have sufficient inventory.</p>
                </div>
              ) : (
                <ul className="alert-list">
                  {lowStockAlerts.map((item) => {
                    const status = getStockStatus(item.quantity);
                    return (
                      <li key={item.id} className="alert-list__item">
                        <div className="alert-list__info">
                          <Link to={`/products/${item.id}`} className="alert-list__name">
                            {item.name}
                          </Link>
                          <span className="alert-list__meta">
                            #{item.id} · {item.address || 'No address'}
                          </span>
                        </div>
                        <div className="alert-list__right">
                          <StatusBadge quantity={item.quantity} />
                          <span className={`alert-list__qty alert-list__qty--${status.tone}`}>
                            {item.quantity} unit{item.quantity === 1 ? '' : 's'}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(productToDelete)}
        title="Delete Product"
        message={
          productToDelete
            ? `Are you sure you want to delete "${productToDelete.name}" (#${productToDelete.id})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
