/**
 * Generates a URL-safe slug from a string.
 * @param {string} text - The input string (e.g. title).
 * @returns {string} The URL-friendly slug.
 */
export function generateSlug(text) {
  if (!text) return '';
  
  const baseSlug = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')     // Remove non-word, non-space, non-hyphen characters
    .replace(/[\s_]+/g, '-')       // Replace spaces and underscores with hyphens
    .replace(/-+/g, '-');          // Remove duplicate hyphens
    
  const uniqueId = Math.random().toString(36).substring(2, 8);
  return `${baseSlug}-${uniqueId}`;
}
