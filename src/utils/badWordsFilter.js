const DEFAULT_BAD_WORDS = [
  'abuse', 'abusive', 'spam', 'hate', 'racist', 'slur', 'asshole', 'bitch', 
  'bastard', 'crap', 'damn', 'fuck', 'shit', 'idiot', 'moron', 'stupid'
];

/**
 * Replaces occurrences of bad words in a text with asterisks.
 * @param {string} text - The input text to filter.
 * @param {string[]} [customWords] - Optional list of additional bad words.
 * @returns {string} The filtered text.
 */
export function filterBadWords(text, customWords = []) {
  if (!text) return '';
  const badWords = [...DEFAULT_BAD_WORDS, ...customWords];
  let filteredText = text;
  
  badWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    filteredText = filteredText.replace(regex, '*'.repeat(word.length));
  });
  
  return filteredText;
}

/**
 * Checks if the text contains any bad words.
 * @param {string} text 
 * @returns {boolean} True if bad words are detected.
 */
export function hasBadWords(text) {
  if (!text) return false;
  return DEFAULT_BAD_WORDS.some(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    return regex.test(text);
  });
}
