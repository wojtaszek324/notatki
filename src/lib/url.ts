// Łączy ścieżkę z `base` strony (GitHub Pages: /notatki/) bez podwójnych ukośników.
export function joinBase(base: string, path = ''): string {
  const b = base.endsWith('/') ? base : base + '/';
  const p = path.replace(/^\/+/, '');
  return b + p;
}

/** Adres strony wewnątrz serwisu, zawsze z ukośnikiem na końcu (trailingSlash: always). */
export function href(path = ''): string {
  const url = joinBase(import.meta.env.BASE_URL, path);
  if (url.endsWith('/') || /\.[a-z0-9]+$/i.test(url) || url.includes('#')) return url;
  return url + '/';
}
