export function StatCard({ title, value, subtitle, icon: Icon, tone = 'primary', actionLabel, onAction }) {
  return (
    <div className="stat-card">
      <div className="stat-card__top">
        <div>
          <span className="stat-card__title">{title}</span>
          <div className="stat-card__value">{value}</div>
        </div>
        {Icon && (
          <div className={`stat-card__icon stat-card__icon--${tone}`} aria-hidden="true">
            <Icon size={22} />
          </div>
        )}
      </div>
      {(subtitle || actionLabel) && (
        <div className="stat-card__footer">
          {subtitle && <span className="stat-card__subtitle">{subtitle}</span>}
          {actionLabel && onAction && (
            <button type="button" className="stat-card__action" onClick={onAction}>
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
