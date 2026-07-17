/**
 * Estimates reading time for a text.
 * @param {string} text - The input text.
 * @param {number} wordsPerMinute - Average words read per minute (default 200).
 * @returns {number} Read time in minutes (minimum 1).
 */
export function calculateReadTime(text, wordsPerMinute = 200) {
  if (!text) return 1;
  const cleanText = text.replace(/[^\w\s]/g, ''); // Remove punctuation
  const wordCount = cleanText.trim().split(/\s+/).filter(w => w.length > 0).length;
  const readTime = Math.ceil(wordCount / wordsPerMinute);
  return readTime || 1;
}
