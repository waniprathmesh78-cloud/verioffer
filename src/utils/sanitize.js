/**
 * @file sanitize.js
 * @description Input sanitization utility to prevent XSS attacks and injection
 */

/**
 * Strips HTML tags, script elements, and dangerous protocols from user inputs.
 * @param {string} input - Raw string input
 * @returns {string} Sanitized string safe for rendering and storage
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') {
    return '';
  }
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

/**
 * Sanitizes an object with string fields recursively.
 * @param {Object} obj - Object containing potential raw inputs
 * @returns {Object} Cleaned object
 */
export function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const cleaned = Array.isArray(obj) ? [] : {};
  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === 'string') {
      cleaned[key] = sanitizeInput(val);
    } else if (typeof val === 'object' && val !== null) {
      cleaned[key] = sanitizeObject(val);
    } else {
      cleaned[key] = val;
    }
  }
  return cleaned;
}
