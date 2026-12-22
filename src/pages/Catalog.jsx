import { useState, useEffect } from 'react';
import { fetchFilters, fetchProducts } from '../Api';
import FilterSidebar from '../Components/FilterSidebar';
import ProductCard from '../Components/ProductCard';

const TABS = [
  { value: 'all', label: 'Все' },
  { value: 'recommended', label: 'Рекомендуем' },
  { value: 'popular', label: 'Популярное' },
  { value: 'new', label: 'Новый' },
  { value: 'weekly', label: 'Сорт недели' },
];

const SORT_OPTIONS = [
  { value: 'popular', label: 'По популярности' },
  { value: 'price_asc', label: 'Сначала дешевле' },
  { value: 'price_desc', label: 'Сначала дороже' },
  { value: 'rating', label: 'По рейтингу' },
  { value: 'newest', label: 'Сначала новинки' },
  { value: 'name', label: 'По алфавиту' },
];

const PAGE_LIMIT = 9;

export default function Catalog({ searchQuery }) {
  const [dictionaries, setDictionaries] = useState(null);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);

  const [tab, setTab] = useState('all');
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);
  const [selectedFilters, setSelectedFilters] = useState({});

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFilters()
      .then(setDictionaries)
      .catch(() => {});
  }, []);

  const loadData = async (targetPage = 1, append = false) => {
    try {
      setError('');
      append ? setLoadingMore(true) : setLoading(true);

      const data = await fetchProducts({
        q: searchQuery.trim(),
        tab,
        sort,
        page: targetPage,
        limit: PAGE_LIMIT,
        ...selectedFilters,
      });

      const items = Array.isArray(data) ? data : data.items || data.products || [];
      const totalCount = data.total ?? data.count ?? items.length;

      setProducts((prev) => (append ? [...prev, ...items] : items));
      setTotal(totalCount);
      setPage(targetPage);
    } catch (err) {
      setError(err.message || 'Не удалось загрузить каталог');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadData(1, false);
  }, [searchQuery, tab, sort, selectedFilters]);

  const handleToggleFilter = (groupKey, value) => {
    setSelectedFilters((prev) => {
      const current = prev[groupKey] || [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [groupKey]: next };
    });
  };

  const handleResetFilters = () => {
    setSelectedFilters({});
    setTab('all');
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));
  const hasMore = products.length < total;
return (
    <div className="container page-content">
      <div className="catalog-head">
        <h1>КАТАЛОГ КОФЕ</h1>
        <span className="found-count">Найдено позиций: {total}</span>
      </div>

      <div className="tabs-bar">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`tab-btn ${tab === t.value ? 'active' : ''}`}
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="catalog-layout">
        <FilterSidebar
          dictionaries={dictionaries}
          selectedFilters={selectedFilters}
          onToggleFilter={handleToggleFilter}
          onReset={handleResetFilters}
        />

        <main className="catalog-main">
          <div className="sort-bar">
            <label>
              <span>Сортировка:</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading ? (
            <div className="state-box">Загрузка каталога...</div>
          ) : error ? (
            <div className="state-box error">
              <p>{error}</p>
              <button type="button" className="btn-dark" onClick={() => loadData(1, false)}>
                Повторить попытку
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="state-box">
              <p>По вашему запросу ничего не найдено.</p>
              <button type="button" className="btn-dark" onClick={handleResetFilters}>
                Сбросить параметры поиска
              </button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    dictionaries={dictionaries}
                  />
                ))}
              </div>

              <div className="pagination-area">
                {hasMore && (
                  <button
                    type="button"
                    className="btn-outline show-more-btn"
                    disabled={loadingMore}
                    onClick={() => loadData(page + 1, true)}
                  >
                    {loadingMore ? 'Загрузка...' : 'Показать ещё'}
                  </button>
                )}

                {totalPages > 1 && (
                  <div className="page-numbers">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      return (
                        <button
                          key={p}
                          type="button"
                          className={`page-btn ${p === page ? 'active' : ''}`}
                          onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            loadData(p, false);
                          }}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}