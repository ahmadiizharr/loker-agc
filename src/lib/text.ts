export function slugify(s: string): string {
  return (s || '')
    .toString()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function stripHtml(html: string): string {
  return (html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function excerpt(text: string, len = 160): string {
  const clean = stripHtml(text);
  if (clean.length <= len) return clean;
  return clean.slice(0, len).replace(/\s+\S*$/, '') + '…';
}

// Sanitize description HTML for safe rendering: keep basic formatting tags only.
const ALLOWED = new Set(['p', 'br', 'b', 'strong', 'i', 'em', 'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'blockquote']);
export function sanitizeDescription(html: string): string {
  if (!html) return '';
  let out = html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/ on\w+="[^"]*"/gi, '')
    .replace(/ on\w+='[^']*'/gi, '');
  out = out.replace(/<\/?([a-z0-9]+)[^>]*>/gi, (m, tag) => {
    const t = String(tag).toLowerCase();
    if (!ALLOWED.has(t)) return ' ';
    return m.startsWith('</') ? `</${t}>` : `<${t}>`;
  });
  return out.replace(/\s+/g, ' ').trim();
}
