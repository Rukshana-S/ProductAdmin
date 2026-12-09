import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  MapPin,
  PackageOpen,
  Pencil,
  Trash2,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatNumber } from '../utils/helpers';

export function ProductTable({
  products = [],
  loading = false,
  sortBy,
  sortOrder,
  onSort,
  onView,
  onEdit,
  onDelete,
  compact = false,
  emptyTitle = 'No products found',
  emptyDescription = 'Add a product to get started or adjust your search filters.',
  emptyAction = null,
}) {
  const renderSortIcon = (column) => {
    if (!onSort) return null;
    if (sortBy !== column) {
      return <ArrowUpDown size={14} className="sort-icon sort-icon--idle" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp size={14} className="sort-icon sort-icon--active" />
    ) : (
      <ArrowDown size={14} className="sort-icon sort-icon--active" />
    );
  };

  const renderHeaderCell = (label, column, align = 'left') => {
    if (!onSort) {
      return <th className={align === 'right' ? 'text-right' : ''}>{label}</th>;
    }

    return (
      <th className={align === 'right' ? 'text-right' : ''}>
        <button
          type="button"
          className={`table-sort-btn ${align === 'right' ? 'table-sort-btn--right' : ''}`}
          onClick={() => onSort(column)}
        >
          <span>{label}</span>
          {renderSortIcon(column)}
        </button>
      </th>
    );
  };

  if (loading) {
    return (
      <div className="state-box">
        <div className="spinner" aria-hidden="true" />
        <p className="state-box__title">Loading products...</p>
        <p className="state-box__desc">Fetching live product records from the backend API.</p>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="state-box">
        <div className="state-box__icon">
          <PackageOpen size={28} />
        </div>
        <p className="state-box__title">{emptyTitle}</p>
        <p className="state-box__desc">{emptyDescription}</p>
        {emptyAction && <div className="state-box__action">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className={`data-table ${compact ? 'data-table--compact' : ''}`}>
        <thead>
          <tr>
            {renderHeaderCell('ID', 'id')}
            {renderHeaderCell('Product Name', 'name')}
            {renderHeaderCell('Address', 'address')}
            {renderHeaderCell('Quantity', 'quantity', 'right')}
            <th>Stock Status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td className="cell-id">#{product.id}</td>
              <td>
                <button
                  type="button"
                  className="table-link-btn"
                  onClick={() => onView?.(product)}
                >
                  {product.name}
                </button>
              </td>
              <td>
                <span className="cell-address">
                  <MapPin size={14} aria-hidden="true" />
                  <span>{product.address || 'Not specified'}</span>
                </span>
              </td>
              <td className="text-right cell-qty">{formatNumber(product.quantity)}</td>
              <td>
                <StatusBadge quantity={product.quantity} />
              </td>
              <td className="text-right">
                <div className="table-actions">
                  {onView && (
                    <button
                      type="button"
                      className="icon-btn icon-btn--neutral"
                      onClick={() => onView(product)}
                      title="View product details"
                      aria-label={`View ${product.name}`}
                    >
                      <Eye size={16} />
                    </button>
                  )}
                  {onEdit && (
                    <button
                      type="button"
                      className="icon-btn icon-btn--primary"
                      onClick={() => onEdit(product)}
                      title="Edit product"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => onDelete(product)}
                      title="Delete product"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
