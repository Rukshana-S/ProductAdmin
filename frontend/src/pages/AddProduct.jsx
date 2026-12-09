import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Boxes, MapPin, PackagePlus, Save } from 'lucide-react';
import { createProduct } from '../services/api';
import { useToast } from '../hooks/useToast';

export function AddProduct() {
  const navigate = useNavigate();
  const toast = useToast();
  const outletContext = useOutletContext();

  const [form, setForm] = useState({
    name: '',
    address: '',
    quantity: '0',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Product name is required.';
    } else if (form.name.trim().length < 2) {
      nextErrors.name = 'Product name must be at least 2 characters.';
    }

    if (!form.address.trim()) {
      nextErrors.address = 'Address / warehouse location is required.';
    } else if (form.address.trim().length < 2) {
      nextErrors.address = 'Address must be at least 2 characters.';
    }

    if (form.quantity === '' || form.quantity === null) {
      nextErrors.quantity = 'Initial quantity is required.';
    } else {
      const parsed = Number(form.quantity);
      if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0) {
        nextErrors.quantity = 'Quantity must be a whole number of 0 or greater.';
      }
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
      const created = await createProduct({
        name: form.name.trim(),
        address: form.address.trim(),
        quantity: Number(form.quantity),
      });
      outletContext?.refreshNavbarProducts?.();
      toast.success(`"${created.name}" was created successfully.`, 'Product Added');
      navigate('/products');
    } catch (err) {
      const msg = err?.message || 'Failed to create product.';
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
          <h2 className="page-header__title">Add New Product</h2>
          <p className="page-header__subtitle">
            Register a new item and initial stock count into the product catalog.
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

      <div className="form-single">
        <section className="card form-card">
          <div className="card__header">
            <div className="card__title-with-icon">
              <span className="card__badge-icon">
                <PackagePlus size={18} />
              </span>
              <div>
                <h3 className="card__title">Product Information</h3>
                <p className="card__subtitle">Enter product details and initial stock quantity</p>
              </div>
            </div>
          </div>

          <form className="card__body form-stack" onSubmit={handleSubmit} noValidate>
            {submitError && (
              <div className="alert alert--danger" role="alert">
                <AlertCircle size={18} className="alert__icon" />
                <div>
                  <strong>Unable to save product</strong>
                  <p>{submitError}</p>
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="product-name" className="form-label">
                Product Name <span className="required-mark">*</span>
              </label>
              <input
                id="product-name"
                type="text"
                className={`form-control ${errors.name ? 'form-control--error' : ''}`}
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Laptop"
                maxLength={120}
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="product-address" className="form-label">
                Address / Location <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <MapPin size={17} className="input-with-icon__left" aria-hidden="true" />
                <input
                  id="product-address"
                  type="text"
                  className={`form-control form-control--icon-left ${
                    errors.address ? 'form-control--error' : ''
                  }`}
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="e.g., Coimbatore"
                  maxLength={160}
                />
              </div>
              {errors.address && <p className="form-error">{errors.address}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="product-quantity" className="form-label">
                Initial Quantity <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <Boxes size={17} className="input-with-icon__left" aria-hidden="true" />
                <input
                  id="product-quantity"
                  type="number"
                  min="0"
                  step="1"
                  className={`form-control form-control--icon-left ${
                    errors.quantity ? 'form-control--error' : ''
                  }`}
                  value={form.quantity}
                  onChange={(e) => updateField('quantity', e.target.value)}
                  placeholder="10"
                />
              </div>
              {errors.quantity ? (
                <p className="form-error">{errors.quantity}</p>
              ) : (
                <p className="form-hint">Enter a non-negative integer for starting stock.</p>
              )}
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
                <span>{submitting ? 'Creating Product...' : 'Create Product'}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
