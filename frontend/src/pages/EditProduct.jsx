import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  MapPin,
  Pencil,
  Save,
  Warehouse,
} from 'lucide-react';
import { getProductById, updateProduct } from '../services/api';
import { useToast } from '../hooks/useToast';
import { StatusBadge } from '../components/StatusBadge';
import { formatNumber } from '../utils/helpers';

export function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const outletContext = useOutletContext();

  const [product, setProduct] = useState(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = useCallback(async (signal) => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await getProductById(id, signal);
      setProduct(data);
      setName(data.name || '');
      setAddress(data.address || '');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setLoadError(err?.message || 'Failed to load product details.');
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
          setName(data.name || '');
          setAddress(data.address || '');
          setLoadError('');
        }
      } catch (err) {
        if (err?.name !== 'AbortError' && !controller.signal.aborted) {
          setLoadError(err?.message || 'Failed to load product details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();

    return () => controller.abort();
  }, [id]);

  const validate = () => {
    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Product name is required.';
    } else if (name.trim().length < 2) {
      nextErrors.name = 'Product name must be at least 2 characters.';
    }

    if (!address.trim()) {
      nextErrors.address = 'Address / warehouse location is required.';
    } else if (address.trim().length < 2) {
      nextErrors.address = 'Address must be at least 2 characters.';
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
      const updated = await updateProduct(id, {
        name: name.trim(),
        address: address.trim(),
      });
      outletContext?.refreshNavbarProducts?.();
      toast.success(`"${updated.name}" has been updated.`, 'Changes Saved');
      navigate('/products');
    } catch (err) {
      const msg = err?.message || 'Failed to update product.';
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2 className="page-header__title">Edit Product #{id}</h2>
          <p className="page-header__subtitle">
            Update product name and warehouse address via PUT /products/{id}.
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
        </div>
      </div>

      {loading ? (
        <section className="card">
          <div className="state-box">
            <div className="spinner" aria-hidden="true" />
            <p className="state-box__title">Loading product #{id}...</p>
            <p className="state-box__desc">Retrieving current product details.</p>
          </div>
        </section>
      ) : loadError ? (
        <div className="alert alert--danger" role="alert">
          <AlertCircle size={18} className="alert__icon" />
          <div className="alert__body">
            <strong>Unable to load product</strong>
            <p>{loadError}</p>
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
        <div className="form-layout">
          <section className="card form-card">
            <div className="card__header">
              <div className="card__title-with-icon">
                <span className="card__badge-icon">
                  <Pencil size={18} />
                </span>
                <div>
                  <h3 className="card__title">Edit Details</h3>
                  <p className="card__subtitle">Modify name and address fields</p>
                </div>
              </div>
            </div>

            <form className="card__body form-stack" onSubmit={handleSubmit} noValidate>
              {submitError && (
                <div className="alert alert--danger" role="alert">
                  <AlertCircle size={18} className="alert__icon" />
                  <div>
                    <strong>Failed to save changes</strong>
                    <p>{submitError}</p>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="edit-name" className="form-label">
                  Product Name <span className="required-mark">*</span>
                </label>
                <input
                  id="edit-name"
                  type="text"
                  className={`form-control ${errors.name ? 'form-control--error' : ''}`}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="Enter product name"
                  maxLength={120}
                />
                {errors.name && <p className="form-error">{errors.name}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="edit-address" className="form-label">
                  Address / Location <span className="required-mark">*</span>
                </label>
                <div className="input-with-icon">
                  <MapPin size={17} className="input-with-icon__left" aria-hidden="true" />
                  <input
                    id="edit-address"
                    type="text"
                    className={`form-control form-control--icon-left ${
                      errors.address ? 'form-control--error' : ''
                    }`}
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
                    }}
                    placeholder="Enter warehouse address"
                    maxLength={160}
                  />
                </div>
                {errors.address && <p className="form-error">{errors.address}</p>}
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => navigate('/products')}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={submitting}>
                  <Save size={16} />
                  <span>{submitting ? 'Saving Changes...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </section>

          <aside className="card info-side-card">
            <div className="card__header">
              <h3 className="card__title">Current Stock Record</h3>
            </div>
            <div className="card__body info-side-list">
              <div className="detail-kv">
                <span>Product ID</span>
                <strong>#{product?.id}</strong>
              </div>
              <div className="detail-kv">
                <span>Current Quantity</span>
                <strong>{formatNumber(product?.quantity)} units</strong>
              </div>
              <div className="detail-kv">
                <span>Stock Status</span>
                <StatusBadge quantity={product?.quantity} />
              </div>

              <p className="muted-text">
                The backend <code>PUT /products/{id}</code> endpoint updates <code>name</code> and{' '}
                <code>address</code> only. To adjust stock quantity, use the Inventory page.
              </p>

              <Link
                to={`/inventory?search=${encodeURIComponent(product?.name || '')}`}
                className="btn btn--secondary btn--full"
              >
                <Warehouse size={16} />
                <span>Adjust Stock in Inventory</span>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
