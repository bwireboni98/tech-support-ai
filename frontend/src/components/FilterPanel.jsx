import React from 'react';
import {
  Briefcase,
  Building2,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wallet
} from 'lucide-react';

export const CURRENCY_CONFIG = {
  TZS: { label: 'TZS', min: 200000, max: 10000000, step: 50000, defaultBudget: 1500000 },
  USD: { label: 'USD', min: 100, max: 5000, step: 50, defaultBudget: 800 },
  KES: { label: 'KES', min: 10000, max: 500000, step: 5000, defaultBudget: 95000 },
  EUR: { label: 'EUR', min: 100, max: 4500, step: 50, defaultBudget: 750 }
};

export const DEVICE_CATEGORIES = [
  'Laptop',
  'Smartphone',
  'Tablet',
  'Desktop',
  'Accessories'
];

export const WORK_PROFILES = [
  'Software Development',
  'University / Study',
  'Graphic Design',
  'Video Editing',
  'Office / Accounting',
  'Gaming',
  'Content Creation',
  'Everyday Use'
];

export const BRAND_PREFERENCES = [
  'No Preference',
  'Lenovo',
  'Apple',
  'Dell',
  'HP',
  'Asus',
  'Samsung',
  'Acer',
  'Google'
];

export default function FilterPanel({
  filters,
  onChange,
  onReset,
  onAnalyze,
  disabled,
  isOpenMobile,
  onCloseMobile
}) {
  const currencyMeta = CURRENCY_CONFIG[filters.currency] || CURRENCY_CONFIG.TZS;

  const update = (patch) => {
    onChange({ ...filters, ...patch });
  };

  const handleCurrencyChange = (currency) => {
    const nextMeta = CURRENCY_CONFIG[currency];
    update({ currency, budget: nextMeta.defaultBudget });
  };

  const formatBudget = (amount) => {
    return `${Number(amount || 0).toLocaleString()} ${filters.currency}`;
  };

  return (
    <aside className={`filter-panel ${isOpenMobile ? 'filter-panel--open' : ''}`}>
      <div className="filter-panel__header">
        <div className="filter-panel__title-group">
          <SlidersHorizontal size={17} className="filter-panel__icon" />
          <h2>Device Filters</h2>
        </div>
        <div className="filter-panel__header-actions">
          <button
            type="button"
            className="btn-text"
            onClick={onReset}
            title="Reset all filters"
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            type="button"
            className="btn-icon-only mobile-only"
            onClick={onCloseMobile}
            aria-label="Close filters"
          >
            ×
          </button>
        </div>
      </div>

      <p className="filter-panel__subtitle">
        Set your budget, work needs, and brand preference. The AI analyzes them with every message.
      </p>

      <div className="filter-panel__body">
        {/* Device Category */}
        <section className="filter-group">
          <label className="filter-label">Device Type</label>
          <div className="chip-grid">
            {DEVICE_CATEGORIES.map((category) => {
              const active = filters.deviceCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  className={`chip ${active ? 'chip--active' : ''}`}
                  onClick={() => update({ deviceCategory: category })}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* Budget & Currency */}
        <section className="filter-group">
          <div className="filter-label-row">
            <label className="filter-label">
              <Wallet size={14} />
              Budget
            </label>
            <div className="currency-toggle" role="group" aria-label="Currency">
              {Object.keys(CURRENCY_CONFIG).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`currency-btn ${filters.currency === code ? 'currency-btn--active' : ''}`}
                  onClick={() => handleCurrencyChange(code)}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="budget-display">
            <span className="budget-value">{formatBudget(filters.budget)}</span>
            <input
              type="number"
              className="budget-input"
              min={0}
              max={100000000}
              step={currencyMeta.step}
              value={filters.budget}
              onChange={(e) => update({ budget: Math.max(0, Number(e.target.value) || 0) })}
              aria-label="Exact budget amount"
            />
          </div>

          <input
            type="range"
            className="budget-slider"
            min={currencyMeta.min}
            max={currencyMeta.max}
            step={currencyMeta.step}
            value={Math.min(Math.max(filters.budget, currencyMeta.min), currencyMeta.max)}
            onChange={(e) => update({ budget: Number(e.target.value) })}
            aria-label="Budget range slider"
          />
          <div className="slider-bounds">
            <span>{currencyMeta.min.toLocaleString()}</span>
            <span>{currencyMeta.max.toLocaleString()}+ {filters.currency}</span>
          </div>
        </section>

        {/* Work / Needs */}
        <section className="filter-group">
          <label className="filter-label">
            <Briefcase size={14} />
            Your Work &amp; Needs
          </label>
          <div className="chip-grid">
            {WORK_PROFILES.map((work) => {
              const active = filters.workType === work;
              return (
                <button
                  key={work}
                  type="button"
                  className={`chip ${active ? 'chip--active' : ''}`}
                  onClick={() => update({ workType: work })}
                >
                  {work}
                </button>
              );
            })}
          </div>
        </section>

        {/* Company / Brand Preference */}
        <section className="filter-group">
          <label className="filter-label">
            <Building2 size={14} />
            Company / Brand Preference
          </label>
          <div className="chip-grid">
            {BRAND_PREFERENCES.map((brand) => {
              const active = filters.companyPreference === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  className={`chip ${active ? 'chip--active' : ''}`}
                  onClick={() => update({ companyPreference: brand })}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </section>

        {/* Region */}
        <section className="filter-group">
          <label className="filter-label" htmlFor="regionInput">
            <MapPin size={14} />
            Region / Market
          </label>
          <input
            id="regionInput"
            type="text"
            className="text-input"
            placeholder="e.g. Tanzania, Dar es Salaam, Kenya..."
            value={filters.region}
            onChange={(e) => update({ region: e.target.value })}
          />
        </section>
      </div>

      <div className="filter-panel__footer">
        <button
          type="button"
          className="btn-primary btn-analyze"
          onClick={onAnalyze}
          disabled={disabled}
        >
          <Sparkles size={16} />
          Analyze My Budget &amp; Needs
        </button>
      </div>
    </aside>
  );
}
