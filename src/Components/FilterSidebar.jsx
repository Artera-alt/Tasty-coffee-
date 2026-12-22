import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

const FILTER_GROUPS = [
  { key: 'acidity', title: 'Кислотность' },
  { key: 'body', title: 'Плотность' },
  { key: 'roast', title: 'Обжарка' },
  { key: 'flavor', title: 'Вкус' },
  { key: 'country', title: 'Страна' },
  { key: 'feature', title: 'Особенности' },
];

export default function FilterSidebar({ dictionaries, selectedFilters, onToggleFilter, onReset }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalSelected = FILTER_GROUPS.reduce(
    (sum, g) => sum + (selectedFilters[g.key]?.length || 0),
    0
  );

  const renderContent = () => (
    <div className="filter-box">
      <div className="filter-top">
        <h3>
          Фильтры {totalSelected > 0 && <span className="filter-count">{totalSelected}</span>}
        </h3>
        {mobileOpen && (
          <button type="button" className="icon-btn" onClick={() => setMobileOpen(false)}>
            <X size={20} />
          </button>
        )}
      </div>

      {FILTER_GROUPS.map(({ key, title }) => {
        const options = dictionaries?.[key] || [];
        const activeValues = selectedFilters[key] || [];
        if (!options.length) return null;

        return (
          <div key={key} className="filter-group">
            <div className="filter-group-title">
              <span>{title}</span>
              {activeValues.length > 0 && <span className="group-badge">{activeValues.length}</span>}
            </div>
            <div className="filter-options">
              {options.map((opt) => {
                const checked = activeValues.includes(String(opt.value));
                return (
                  <label key={opt.value} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleFilter(key, String(opt.value))}
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}

      <button
        type="button"
        className="btn-dark full-width"
        onClick={onReset}
        disabled={totalSelected === 0}
      >
        Сбросить фильтры {totalSelected > 0 ? `(${totalSelected})` : ''}
      </button>
    </div>
  );

  return (
    <>
      <button
        type="button"
        className="btn-outline mobile-filter-trigger"
        onClick={() => setMobileOpen(true)}
      >
        <SlidersHorizontal size={16} />
        <span>Фильтры {totalSelected > 0 ? `(${totalSelected})` : ''}</span>
      </button>

      <aside className={`catalog-sidebar ${mobileOpen ? 'open' : ''}`}>
        {renderContent()}
      </aside>
    </>
  );
}