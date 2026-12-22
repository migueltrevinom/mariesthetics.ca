const DANGEROUS_PAIRED_TAGS =
  /<(script|style|iframe|object|embed|svg|math|form|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi;

const DANGEROUS_SINGLE_TAGS =
  /<\/?(script|style|iframe|object|embed|svg|math|form|noscript|template|meta|link|base|input|button|textarea|select)\b[^>]*\/?>/gi;

const EVENT_HANDLER_ATTRS =
  /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;

const SRCDOC_ATTRS =
  /\s+srcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;

const DANGEROUS_URI_ATTRS =
  /\s+(href|src|xlink:href|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data):[^"]*"|'\s*(?:javascript|vbscript|data):[^']*'|(?:\s*)(?:javascript|vbscript|data):[^\s>]+)/gi;

/**
 * Strips executable markup, event handlers, and unsafe URI schemes from stored
 * HTML blog content before rendering with dangerouslySetInnerHTML.
 */
export function sanitizeBlogHtml(html: string): string {
  if (!html) return "";
  let clean = html;
  // Loop once more after stripping paired tags to neutralize nested tag obfuscation.
  for (let i = 0; i < 2; i++) {
    clean = clean
      .replace(DANGEROUS_PAIRED_TAGS, "")
      .replace(DANGEROUS_SINGLE_TAGS, "")
      .replace(EVENT_HANDLER_ATTRS, "")
      .replace(SRCDOC_ATTRS, "")
      .replace(DANGEROUS_URI_ATTRS, "");
  }
  return clean;
}
