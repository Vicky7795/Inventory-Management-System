/**
 * Formats a number or numeric string as Indian Rupee (INR) currency with Indian number grouping (en-IN).
 * Example: 125000 -> ₹1,25,000.00
 */
export const formatCurrency = (amount, includeDecimals = true) => {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return '₹0.00';
  }
  const num = Number(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(num);
};

export const formatINR = (amount, includeDecimals = true) => formatCurrency(amount, includeDecimals);
