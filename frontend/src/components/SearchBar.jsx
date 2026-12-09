import { Search, X } from 'lucide-react';

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search products...',
  ariaLabel = 'Search products',
  onSubmit,
  className = '',
}) {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <div className={`search-bar ${className}`.trim()}>
      <Search size={17} className="search-bar__icon" aria-hidden="true" />
      <input
        type="search"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
