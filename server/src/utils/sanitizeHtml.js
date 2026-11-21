import sanitize from 'sanitize-html';

/**
 * Sanitizes rich-text HTML coming from the admin editor before it is stored.
 * Public pages render this HTML directly, so scripts/event handlers are stripped
 * even though only authenticated staff can write content.
 */
const options = {
  allowedTags: [
    'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'blockquote', 'pre', 'code',
    'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'sub', 'sup', 'small', 'span',
    'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption',
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'iframe', 'div',
  ],
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    iframe: ['src', 'title', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'loading'],
    th: ['colspan', 'rowspan', 'scope'],
    td: ['colspan', 'rowspan'],
    '*': ['id', 'class', 'style'],
  },
  allowedStyles: {
    '*': {
      'text-align': [/^(left|right|center|justify)$/],
      color: [/^#[0-9a-f]{3,8}$/i, /^rgb\(/i],
      'background-color': [/^#[0-9a-f]{3,8}$/i, /^rgb\(/i],
    },
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com', 'www.google.com'],
  transformTags: {
    // External links open safely in a new tab
    a: (tagName, attribs) => {
      const isExternal = /^https?:\/\//i.test(attribs.href || '');
      return {
        tagName,
        attribs: isExternal ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } : attribs,
      };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { loading: 'lazy', ...attribs, alt: attribs.alt ?? '' } }),
  },
};

const sanitizeHtml = (html = '') => sanitize(String(html), options);

export default sanitizeHtml;
