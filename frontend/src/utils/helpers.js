export const LOW_STOCK_THRESHOLD = 5;

/**
 * Derive stock status metadata from a product quantity.
 * @param {number|null|undefined} quantity
 * @returns {{ key: string, label: string, tone: 'success'|'warning'|'danger' }}
 */
export function getStockStatus(quantity) {
  const qty = Number(quantity ?? 0);

  if (qty <= 0) {
    return {
      key: 'out_of_stock',
      label: 'Out of Stock',
      tone: 'danger',
    };
  }

  if (qty <= LOW_STOCK_THRESHOLD) {
    return {
      key: 'low_stock',
      label: 'Low Stock',
      tone: 'warning',
    };
  }

  return {
    key: 'in_stock',
    label: 'In Stock',
    tone: 'success',
  };
}

/**
 * Format an integer safely for display.
 * @param {number} value
 * @returns {string}
 */
export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('en-US');
}

/**
 * Basic RFC-like email format check for form validation.
 * @param {string} email
 * @returns {boolean}
 */
export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

/**
 * Compute dashboard and inventory summary statistics from actual product records.
 * Note: The backend Product entity only stores id, name, address, and quantity (no price field).
 * @param {Array} products
 */
export function calculateProductStats(products = []) {
  const list = Array.isArray(products) ? products : [];
  let totalStock = 0;
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  const locationSet = new Set();

  for (const item of list) {
    const qty = Number(item?.quantity ?? 0);
    totalStock += Number.isFinite(qty) ? qty : 0;

    if (item?.address && String(item.address).trim()) {
      locationSet.add(String(item.address).trim());
    }

    const status = getStockStatus(qty);
    if (status.key === 'out_of_stock') {
      outOfStockCount += 1;
    } else if (status.key === 'low_stock') {
      lowStockCount += 1;
    } else {
      inStockCount += 1;
    }
  }

  return {
    totalProducts: list.length,
    totalStock,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    attentionCount: lowStockCount + outOfStockCount,
    uniqueLocations: locationSet.size,
  };
}

/**
 * Sort products cleanly without mutating the source array.
 * @param {Array} products
 * @param {'id'|'name'|'address'|'quantity'} sortBy
 * @param {'asc'|'desc'} sortOrder
 */
export function sortProducts(products = [], sortBy = 'id', sortOrder = 'desc') {
  const factor = sortOrder === 'asc' ? 1 : -1;
  return [...products].sort((a, b) => {
    if (sortBy === 'id' || sortBy === 'quantity') {
      return (Number(a?.[sortBy] ?? 0) - Number(b?.[sortBy] ?? 0)) * factor;
    }

    const valA = String(a?.[sortBy] ?? '').toLowerCase();
    const valB = String(b?.[sortBy] ?? '').toLowerCase();
    return valA.localeCompare(valB) * factor;
  });
}

/**
 * Format an ISO timestamp into a readable date string.
 * @param {string|null|undefined} isoString
 * @returns {string}
 */
export function formatDate(isoString) {
  if (!isoString) return 'Not available';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Resolve page title and breadcrumbs for the top Navbar based on the current route.
 * @param {string} pathname
 */
export function getPageMeta(pathname) {
  if (pathname === '/dashboard') {
    return {
      title: 'Dashboard',
      breadcrumbs: [{ label: 'Home', to: '/' }, { label: 'Dashboard' }],
    };
  }

  if (pathname === '/products') {
    return {
      title: 'Products',
      breadcrumbs: [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Products' }],
    };
  }

  if (pathname === '/add-product') {
    return {
      title: 'Add Product',
      breadcrumbs: [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Products', to: '/products' },
        { label: 'Add Product' },
      ],
    };
  }

  if (/^\/products\/edit\/[^/]+$/.test(pathname)) {
    return {
      title: 'Edit Product',
      breadcrumbs: [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Products', to: '/products' },
        { label: 'Edit Product' },
      ],
    };
  }

  if (/^\/products\/[^/]+$/.test(pathname)) {
    return {
      title: 'Product Details',
      breadcrumbs: [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Products', to: '/products' },
        { label: 'Product Details' },
      ],
    };
  }

  if (pathname === '/inventory') {
    return {
      title: 'Inventory Management',
      breadcrumbs: [{ label: 'Dashboard', to: '/dashboard' }, { label: 'Inventory' }],
    };
  }

  if (pathname === '/profile') {
    return {
      title: 'My Profile',
      breadcrumbs: [{ label: 'Dashboard', to: '/dashboard' }, { label: 'My Profile' }],
    };
  }

  return {
    title: 'ProductAdmin',
    breadcrumbs: [{ label: 'Dashboard', to: '/dashboard' }],
  };
}
