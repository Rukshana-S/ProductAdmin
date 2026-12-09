import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { deleteProduct } from '../services/api';
import { formatNumber, getStockStatus, sortProducts } from '../utils/helpers';
import { SearchBar } from '../components/SearchBar';
import { ProductTable } from '../components/ProductTable';
import { ConfirmDialog } from '../components/ConfirmDialog';

const PAGE_SIZE_OPTIONS = [5, 10, 20];

export function Products() {
  const navigate = useNavigate();
  const toast = useToast();
  const outletContext = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const { products, loading, error, refreshProducts } = useProducts();

  const searchQuery = searchParams.get('search') || '';
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filteredAndSorted = useMemo(() => {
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

    return sortProducts(filtered, sortBy, sortOrder);
  }, [products, searchQuery, statusFilter, sortBy, sortOrder]);

  const totalItems = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder(column === 'id' || column === 'quantity' ? 'desc' : 'asc');
    }
    setCurrentPage(1);
  };

  const handleSortSelectChange = (value) => {
    const [col, ord] = value.split(':');
    setSortBy(col);
    setSortOrder(ord);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setCurrentPage(1);
    if (value) {
      setSearchParams({ search: value }, { replace: true });
    } else if (searchParams.has('search')) {
      setSearchParams({}, { replace: true });
    }
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSortBy('id');
    setSortOrder('desc');
    setCurrentPage(1);
    if (searchParams.has('search')) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleRefresh = async () => {
    await refreshProducts();
    outletContext?.refreshNavbarProducts?.();
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(productToDelete.id);
      toast.success(`"${productToDelete.name}" has been removed.`, 'Product Deleted');
      setProductToDelete(null);
      await handleRefresh();
    } catch (err) {
      toast.error(err?.message || 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== 'all';
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2 className="page-header__title">
            Product Catalog <span className="count-pill">{formatNumber(products.length)}</span>
          </h2>
          <p className="page-header__subtitle">
            Browse, search, filter, edit, and manage all products in your MySQL database.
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

      {error && (
        <div className="alert alert--danger" role="alert">
          <AlertCircle size={18} className="alert__icon" />
          <div className="alert__body">
            <strong>Failed to load products</strong>
            <p>{error}</p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={handleRefresh}>
            Retry
          </button>
        </div>
      )}

      <section className="card">
        <div className="toolbar">
          <SearchBar
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search by product name, address, or ID..."
            ariaLabel="Search products by name"
            className="toolbar__search"
          />

          <div className="toolbar__controls">
            <div className="select-wrap">
              <Filter size={15} className="select-wrap__icon" aria-hidden="true" />
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by stock status"
              >
                <option value="all">All Stock Statuses</option>
                <option value="in_stock">In Stock (&gt; 5)</option>
                <option value="low_stock">Low Stock (1–5)</option>
                <option value="out_of_stock">Out of Stock (0)</option>
              </select>
            </div>

            <select
              className="form-select"
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => handleSortSelectChange(e.target.value)}
              aria-label="Sort products"
            >
              <option value="id:desc">Sort: Newest ID</option>
              <option value="id:asc">Sort: Oldest ID</option>
              <option value="name:asc">Sort: Name (A–Z)</option>
              <option value="name:desc">Sort: Name (Z–A)</option>
              <option value="quantity:asc">Sort: Quantity (Low–High)</option>
              <option value="quantity:desc">Sort: Quantity (High–Low)</option>
            </select>

            {hasActiveFilters && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <ProductTable
          products={paginatedProducts}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          onView={(product) => navigate(`/products/${product.id}`)}
          onEdit={(product) => navigate(`/products/edit/${product.id}`)}
          onDelete={(product) => setProductToDelete(product)}
          emptyTitle={hasActiveFilters ? 'No matching products' : 'No products available'}
          emptyDescription={
            hasActiveFilters
              ? 'Try adjusting your search keyword or stock status filter.'
              : 'Get started by adding your first product to the system.'
          }
          emptyAction={
            hasActiveFilters ? (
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
            )
          }
        />

        {!loading && totalItems > 0 && (
          <div className="pagination-bar">
            <div className="pagination-bar__info">
              Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
              <strong>{totalItems}</strong> product{totalItems === 1 ? '' : 's'}
            </div>

            <div className="pagination-bar__controls">
              <label className="page-size-label">
                <span>Rows:</span>
                <select
                  className="form-select form-select--sm"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>

              <div className="pagination-buttons">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={15} />
                  <span>Prev</span>
                </button>

                <span className="pagination-page-indicator">
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(productToDelete)}
        title="Delete Product"
        message={
          productToDelete
            ? `Are you sure you want to permanently delete "${productToDelete.name}" (#${productToDelete.id})?`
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
