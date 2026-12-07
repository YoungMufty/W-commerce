'use strict';

/**
 * Lightweight, zero-dependency HTML/XSS sanitizer for Node.js & Vercel Serverless.
 * Replaces isomorphic-dompurify/jsdom which adds ~8.5s cold start and fails on Vercel Lambda.
 */

const ALLOWED_TAGS = new Set([
  'b', 'i', 'em', 'strong', 'u', 'p', 'br', 'ul', 'ol', 'li',
  'h1', 'h2', 'h3', 'h4', 'a', 'span', 'div'
]);

const ALLOWED_ATTRS = new Set(['href', 'title', 'class']);

/**
 * Strip dangerous HTML elements, event handlers, and scriptable URLs while keeping safe formatting tags.
 */
function sanitizeHTML(dirty) {
  if (dirty === null || dirty === undefined) return '';
  let str = String(dirty);

  // Remove dangerous block elements and their inner contents
  str = str.replace(/<\s*(script|style|iframe|object|embed|applet|svg|math|form|base|meta|link)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  // Remove self-closing / unclosed dangerous tags
  str = str.replace(/<\s*(script|style|iframe|object|embed|applet|svg|math|form|base|meta|link|input|button|textarea|select)\b[^>]*\/?>/gi, '');
  // Remove HTML comments
  str = str.replace(/<!--[\s\S]*?-->/g, '');

  // Filter remaining tags to allowlist and sanitize attributes
  str = str.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g, (match, slash, rawTag, rawAttrs) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (slash) return `</${tag}>`;

    const safeAttrs = [];
    const attrRe = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let m;
    while ((m = attrRe.exec(rawAttrs || '')) !== null) {
      const attrName = m[1].toLowerCase();
      const attrVal = m[2] ?? m[3] ?? m[4] ?? '';
      if (attrName.startsWith('on') || !ALLOWED_ATTRS.has(attrName)) continue;
      if (attrName === 'href') {
        const trimmed = attrVal.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
        if (trimmed.startsWith('javascript:') || trimmed.startsWith('vbscript:') || trimmed.startsWith('data:')) {
          continue;
        }
      }
      const escapedVal = attrVal.replace(/"/g, '&quot;');
      safeAttrs.push(`${attrName}="${escapedVal}"`);
    }

    return safeAttrs.length > 0 ? `<${tag} ${safeAttrs.join(' ')}>` : `<${tag}>`;
  });

  return str;
}

/**
 * Strip all HTML tags and scriptable URI schemes for plain-text fields (titles, reviews, inputs).
 */
function sanitizeText(dirty) {
  if (dirty === null || dirty === undefined) return '';
  let str = String(dirty);
  str = str.replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  str = str.replace(/<!--[\s\S]*?-->/g, '');
  str = str.replace(/<[^>]+>/g, '');
  str = str.replace(/\b(?:javascript|vbscript)\s*:/gi, '');
  return str;
}

/**
 * Drop-in compatible .sanitize(dirty, config) helper matching DOMPurify's API.
 */
function sanitize(dirty, config) {
  if (config && Array.isArray(config.ALLOWED_TAGS) && config.ALLOWED_TAGS.length === 0) {
    return sanitizeText(dirty);
  }
  return sanitizeHTML(dirty);
}

module.exports = {
  sanitize,
  sanitizeHTML,
  sanitizeText,
};
