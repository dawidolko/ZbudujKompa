/**
 * Serialises structured data for an inline `<script type="application/ld+json">`.
 *
 * JSON.stringify alone is not safe there: a string holding "</script>" would close
 * the tag early and let the rest run as markup. `<`, `>` and `&` become Unicode
 * escapes, which JSON parsers read back as the same characters, and U+2028 and
 * U+2029 are escaped because older JavaScript parsers treat them as line breaks.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
