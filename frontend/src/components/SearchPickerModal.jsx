import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';

/**
 * Reusable searchable selection modal for Brands, Work Profiles, and Device Types.
 * Supports category tabs, instant search, "No Preference" option, and custom entries.
 */
export default function SearchPickerModal({
  isOpen,
  title,
  subtitle,
  items,
  selectedValue,
  allowAnyLabel = null,
  placeholder = 'Search...',
  onSelect,
  onClose
}) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setQuery('');
    setActiveCategory('All');
    const timer = setTimeout(() => inputRef.current?.focus(), 40);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const categories = useMemo(() => {
    const unique = new Set(items.map((item) => item.category));
    return ['All', ...Array.from(unique)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalized) return true;
      return (
        item.name.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized)
      );
    });
  }, [items, query, activeCategory]);

  const trimmedQuery = query.trim();
  const hasExactMatch = items.some(
    (item) => item.name.toLowerCase() === trimmedQuery.toLowerCase()
  );

  if (!isOpen) return null;

  const choose = (value) => {
    onSelect(value);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="picker-modal">
        <div className="picker-modal__header">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button
            type="button"
            className="btn-icon-only"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="picker-modal__search-wrap">
          <Search size={16} className="picker-modal__search-icon" />
          <input
            ref={inputRef}
            type="text"
            className="picker-modal__search"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="picker-modal__clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="picker-modal__categories" role="tablist">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`picker-cat-btn ${activeCategory === cat ? 'picker-cat-btn--active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="picker-modal__list">
          {allowAnyLabel && !trimmedQuery && activeCategory === 'All' && (
            <button
              type="button"
              className={`picker-item ${selectedValue === allowAnyLabel ? 'picker-item--selected' : ''}`}
              onClick={() => choose(allowAnyLabel)}
            >
              <div>
                <div className="picker-item__name">{allowAnyLabel}</div>
                <div className="picker-item__cat">Let Gemini pick the best value option</div>
              </div>
              {selectedValue === allowAnyLabel && <Check size={16} className="picker-item__check" />}
            </button>
          )}

          {trimmedQuery && !hasExactMatch && (
            <button
              type="button"
              className="picker-item picker-item--custom"
              onClick={() => choose(trimmedQuery)}
            >
              <div className="picker-item__custom-row">
                <Plus size={15} />
                <span>Use custom: <strong>{trimmedQuery}</strong></span>
              </div>
            </button>
          )}

          {filteredItems.map((item) => {
            const active = selectedValue === item.name;
            return (
              <button
                key={`${item.category}-${item.name}`}
                type="button"
                className={`picker-item ${active ? 'picker-item--selected' : ''}`}
                onClick={() => choose(item.name)}
              >
                <div>
                  <div className="picker-item__name">{item.name}</div>
                  <div className="picker-item__cat">{item.category}</div>
                </div>
                {active && <Check size={16} className="picker-item__check" />}
              </button>
            );
          })}

          {filteredItems.length === 0 && !trimmedQuery && (
            <div className="picker-empty">No items match this filter.</div>
          )}
        </div>

        <div className="picker-modal__footer">
          <span>{filteredItems.length} options available</span>
          <button type="button" className="btn-outline" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
