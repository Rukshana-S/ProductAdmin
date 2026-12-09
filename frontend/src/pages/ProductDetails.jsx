import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Boxes,
  Hash,
  MapPin,
  Package,
  Pencil,
  Trash2,
  Warehouse,
} from 'lucide-react';
import { deleteProduct, getProductById } from '../services/api';
import { useToast } from '../hooks/useToast';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LOW_STOCK_THRESHOLD, formatNumber } from '../utils/helpers';

export function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const outletContext = useOutletContext();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadProduct = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const data = await getProductById(id, signal);
      setProduct(data);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError(err?.message || 'Unable to load product details.');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const data = await getProductById(id, controller.signal);
        if (!controller.signal.aborted) {
          setProduct(data);
          setError('');
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setError(err?.message || 'Unable to load product details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [id]);

  const handleDelete = async () => {
    if (!product) return;
    setDeleting(true);
    try {
      await deleteProduct(product.id);
      outletContext?.refreshNavbarProducts?.();
      toast.success(`"${product.name}" was deleted.`, 'Product Deleted');
      navigate('/products');
    } catch (err) {
      toast.error(err?.message || 'Failed to delete product.');
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2 className="page-header__title">
            {product ? product.name : `Product #${id}`}
          </h2>
          <p className="page-header__subtitle">
            Detailed product record and stock availability status.
          </p>
        </div>

        <div className="page-header__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => navigate('/products')}
          >
            <ArrowLeft size={16} />
            <span>Back to Products</span>
          </button>
          {product && (
            <>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => navigate(`/products/edit/${product.id}`)}
              >
                <Pencil size={16} />
                <span>Edit Product</span>
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 size={16} />
                <span>Delete Product</span>
              </button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <section className="card">
          <div className="state-box">
            <div className="spinner" aria-hidden="true" />
            <p className="state-box__title">Loading product details...</p>
            <p className="state-box__desc">Fetching product #{id} from the server.</p>
          </div>
        </section>
      ) : error ? (
        <div className="alert alert--danger" role="alert">
          <AlertCircle size={18} className="alert__icon" />
          <div className="alert__body">
            <strong>Product unavailable</strong>
            <p>{error}</p>
          </div>
          <div className="alert__actions">
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => loadProduct()}>
              Retry
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => navigate('/products')}
            >
              Back to Products
            </button>
          </div>
        </div>
      ) : (
        <div className="details-grid">
          <section className="card">
            <div className="card__header">
              <div>
                <h3 className="card__title">Product Overview</h3>
                <p className="card__subtitle">Core fields stored in MySQL table products</p>
              </div>
              <StatusBadge quantity={product.quantity} />
            </div>

            <div className="card__body detail-fields">
              <div className="detail-field">
                <div className="detail-field__label">
                  <Hash size={15} />
                  <span>Product ID</span>
                </div>
                <div className="detail-field__value">#{product.id}</div>
              </div>

              <div className="detail-field">
                <div className="detail-field__label">
                  <Package size={15} />
                  <span>Product Name</span>
                </div>
                <div className="detail-field__value">{product.name}</div>
              </div>

              <div className="detail-field">
                <div className="detail-field__label">
                  <MapPin size={15} />
                  <span>Address / Warehouse</span>
                </div>
                <div className="detail-field__value">
                  {product.address || 'Not specified'}
                </div>
              </div>

              <div className="detail-field">
                <div className="detail-field__label">
                  <Boxes size={15} />
                  <span>Current Quantity</span>
                </div>
                <div className="detail-field__value detail-field__value--large">
                  {formatNumber(product.quantity)} unit{product.quantity === 1 ? '' : 's'}
                </div>
              </div>
            </div>
          </section>

          <aside className="card">
            <div className="card__header">
              <div>
                <h3 className="card__title">Stock Actions</h3>
                <p className="card__subtitle">Quick shortcuts for this item</p>
              </div>
            </div>
            <div className="card__body detail-actions-stack">
              <div className="stock-threshold-box">
                <span>Stock Policy</span>
                <p>
                  Items with 0 units are marked <strong>Out of Stock</strong>, 1–
                  {LOW_STOCK_THRESHOLD} units are marked <strong>Low Stock</strong>, and over{' '}
                  {LOW_STOCK_THRESHOLD} units are <strong>In Stock</strong>.
                </p>
              </div>

              <button
                type="button"
                className="btn btn--primary btn--full"
                onClick={() =>
                  navigate(`/inventory?search=${encodeURIComponent(product.name)}`)
                }
              >
                <Warehouse size={16} />
                <span>Adjust Quantity in Inventory</span>
              </button>

              <button
                type="button"
                className="btn btn--secondary btn--full"
                onClick={() => navigate(`/products/edit/${product.id}`)}
              >
                <Pencil size={16} />
                <span>Edit Name or Address</span>
              </button>

              <button
                type="button"
                className="btn btn--danger btn--full"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 size={16} />
                <span>Delete Product</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Product"
        message={
          product
            ? `Are you sure you want to delete "${product.name}" (#${product.id})? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
