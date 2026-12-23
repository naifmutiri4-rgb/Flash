/**
 * "SAR 449.00" -> { before: 'SAR ', number: '449.00', after: '' }; null when there is no number.
 * The three parts together are exactly the text the server formatted: nothing is computed here. Used by the server's markup and in the browser.
 */
export function moneyParts(text) {
  const parts = /^([^\d٠-٩]*)([\d٠-٩](?:.*[\d٠-٩])?)([^\d٠-٩]*)$/.exec(String(text ?? ''));
  return parts && { before: parts[1], number: parts[2], after: parts[3] };
}
