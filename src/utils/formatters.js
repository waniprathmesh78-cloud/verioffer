/**
 * @file formatters.js
 * @description Formatting utilities for currency (INR/Lakhs), dates, hashes, and badge styles.
 */

/**
 * Formats a numeric salary into Indian Rupee LPA format (e.g., 2400000 -> "₹24.0 LPA").
 * @param {number|string} amount - Salary in INR
 * @returns {string} Formatted LPA string
 */
export function formatLPA(amount) {
  const num = Number(amount);
  if (isNaN(num) || num <= 0) return '₹0 LPA';
  const lpa = num / 100000;
  return `₹${Number.isInteger(lpa) ? lpa : lpa.toFixed(1)} LPA`;
}

/**
 * Formats a numeric salary into full Indian currency format (e.g. ₹24,00,000).
 * @param {number|string} amount
 * @returns {string}
 */
export function formatINR(amount) {
  const num = Number(amount);
  if (isNaN(num) || num <= 0) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

/**
 * Formats an ISO date string into readable format (e.g. 15 Aug 2026).
 * @param {string} isoString
 * @returns {string}
 */
export function formatDate(isoString) {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return String(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return String(isoString);
  }
}

/**
 * Truncates a SHA-256 hash for compact UI display.
 * @param {string} hash
 * @param {number} startChars
 * @param {number} endChars
 * @returns {string}
 */
export function truncateHash(hash, startChars = 8, endChars = 6) {
  if (!hash || typeof hash !== 'string') return '';
  if (hash.length <= startChars + endChars) return hash;
  return `${hash.slice(0, startChars)}...${hash.slice(-endChars)}`;
}

/**
 * Returns Tailwind color classes for verification statuses.
 * @param {string} status - Verified | Pending Verification | Rejected | Expired
 * @returns {{ badge: string, dot: string, text: string }}
 */
export function getStatusStyle(status) {
  switch (status) {
    case 'Verified':
      return {
        badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
        dot: 'bg-emerald-500',
        text: 'text-emerald-700'
      };
    case 'Pending Verification':
      return {
        badge: 'bg-amber-50 text-amber-700 border border-amber-200/80',
        dot: 'bg-amber-500',
        text: 'text-amber-700'
      };
    case 'Rejected':
      return {
        badge: 'bg-rose-50 text-rose-700 border border-rose-200/80',
        dot: 'bg-rose-500',
        text: 'text-rose-700'
      };
    case 'Expired':
    default:
      return {
        badge: 'bg-slate-100 text-slate-700 border border-slate-200',
        dot: 'bg-slate-400',
        text: 'text-slate-600'
      };
  }
}

/**
 * Returns Tailwind classes for offer lifecycle stages.
 * @param {string} stage - Offered | Accepted | Declined | Withdrawn | Joined
 * @returns {string}
 */
export function getLifecycleStyle(stage) {
  switch (stage) {
    case 'Offered':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Accepted':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Declined':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'Withdrawn':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Joined':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}
