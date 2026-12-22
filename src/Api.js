export const MEDIA_HOST = 'https://wl-it.ru';
const API_ROOT = ['https://wl-it.ru', 'api'].join('/');

export function getImageUrl(path) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${MEDIA_HOST}${path}`;
}

export async function fetchFilters() {
  const res = await fetch(`${API_ROOT}/filters`);
  if (!res.ok) throw new Error(`Ошибка фильтров: ${res.status}`);
  const json = await res.json();
  return json?.data || json?.filters || json;
}

export async function fetchProducts(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === 'all') return;
    if (Array.isArray(value)) {
      if (value.length > 0) searchParams.set(key, value.join(','));
    } else {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();
  const url = query ? `${API_ROOT}/products?${query}` : `${API_ROOT}/products`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Ошибка каталога: ${res.status}`);
  const json = await res.json();

  const items = Array.isArray(json)
    ? json
    : json.items || json.products || json.data || json.results || Object.values(json).find(Array.isArray) || [];

  const total = json.total ?? json.count ?? json.total_count ?? json.meta?.total ?? items.length;

  return { items, total };
}