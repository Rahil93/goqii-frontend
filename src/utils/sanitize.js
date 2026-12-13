// Zero-width and bidirectional-override characters: invisible, and usable to
// spoof how text reads ("Trojan Source" style), so they are dropped from input.
const INVISIBLE_CODE_POINTS = new Set([
  0x200b, 0x200c, 0x200d, 0x200e, 0x200f, // zero-width space/joiners, LRM/RLM
  0x202a, 0x202b, 0x202c, 0x202d, 0x202e, // bidi embeddings/overrides
  0x2060, 0x2061, 0x2062, 0x2063, 0x2064, // word joiner, invisible operators
  0x2066, 0x2067, 0x2068, 0x2069, // bidi isolates
  0xfeff, // BOM / zero-width no-break space
])

const TAB = 0x09
const NEWLINE = 0x0a

const isControl = (code) => code < 0x20 || (code >= 0x7f && code <= 0x9f)

/**
 * Clean free-text user input before it is sent to the API.
 *
 * - Unicode NFC normalization
 * - strips invisible/bidi-override characters and control characters
 *   (multiline keeps \n and \t; single-line turns them into spaces)
 * - normalizes line endings and trims
 *
 * This is NOT HTML escaping: React escapes text when rendering, and encoding
 * on input would corrupt the stored data. Never render user data as raw HTML.
 */
export const sanitizeText = (value, { multiline = false } = {}) => {
  if (value === null || value === undefined) return ''

  const normalized = String(value).normalize('NFC').replace(/\r\n?/g, '\n')
  let result = ''

  for (const char of normalized) {
    const code = char.codePointAt(0)

    if (INVISIBLE_CODE_POINTS.has(code)) continue

    if (code === NEWLINE || code === TAB) {
      result += multiline ? char : ' '
    } else if (!isControl(code)) {
      result += char
    }
  }

  return result.trim()
}
