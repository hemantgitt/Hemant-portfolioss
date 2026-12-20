const normalise = (text) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;

/**
 * Picks the intent whose keywords best match the question, or null. Keywords
 * match whole words; longer phrases count for more. Ties go to the intent
 * listed first.
 */
export function matchIntent(question, intents) {
  const text = normalise(question);
  let best = null;
  let bestScore = 0;
  for (const intent of intents) {
    const score = intent.keywords.reduce((sum, k) => (text.includes(normalise(k)) ? sum + k.split(' ').length ** 2 : sum), 0);
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  }
  return best;
}
