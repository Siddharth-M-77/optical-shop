/**
 * Renders a JSON-LD block. `<` (and the JS line separators U+2028/U+2029) are escaped so CMS
 * text containing "</script>" can't break out of the script element (XSS hardening).
 */
const LS = new RegExp('\\u2028', 'g');
const PS = new RegExp('\\u2029', 'g');

export default function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(LS, '\\u2028').replace(PS, '\\u2029');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
