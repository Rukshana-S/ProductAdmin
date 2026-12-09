import { getStockStatus } from '../utils/helpers';

export function StatusBadge({ quantity }) {
  const status = getStockStatus(quantity);

  return (
    <span className={`status-badge status-badge--${status.tone}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {status.label}
    </span>
  );
}
