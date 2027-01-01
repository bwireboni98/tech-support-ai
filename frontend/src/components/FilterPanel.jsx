import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  Cpu,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wallet
} from 'lucide-react';
import {
  DEVICE_TYPES,
  TECH_BRANDS,
  WORK_PROFILES
} from '../data/techCatalog.js';
import SearchPickerModal from './SearchPickerModal.jsx';

export const CURRENCY_CONFIG = {
  TZS: { label: 'TZS', min: 50000, max: 12000000, step: 50000, defaultBudget: 1500000 },
  USD: { label: 'USD', min: 20, max: 6000, step: 20, defaultBudget: 800 },
  KES: { label: 'KES', min: 3000, max: 600000, step: 3000, defaultBudget: 95000 },
  EUR: { label: 'EUR', min: 20, max: 5500, step: 20, defaultBudget: 750 }
};

function PickerTrigger({ icon: Icon, label, value, countLabel, onClick }) {
  return (
    <section className="filter-group">
      <div className="filter-label-row">
        <label className="filter-label">
          <Icon size={14} />
          {label}
        </label>
        <span className="filter-count">{countLabel}</span>
      </div>
      <button type="button" className="picker-trigger" onClick={onClick}>
        <span className="picker-trigger__value">{value}</span>
        <span className="picker-trigger__action">
          <Search size={14} />
          Search
        </span>
      </button>
    </section>
  );
}

export default function FilterPanel({
  filters,
  onChange,
  onReset,
  onAnalyze,
  disabled,
  isOpenMobile,
  onCloseMobile
}) {
  const [openModal, setOpenModal] = useState(null); // 'device' | 'work' | 'brand' | null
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
    <>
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
          Search across global tech brands, professions, and device types (including microcontrollers &amp; lab gear).
        </p>

        <div className="filter-panel__body">
          {/* Device Type (Searchable Modal) */}
          <PickerTrigger
            icon={Cpu}
            label="Device Type"
            value={filters.deviceCategory}
            countLabel={`${DEVICE_TYPES.length}+ types`}
            onClick={() => setOpenModal('device')}
          />

          {/* Work / Needs (Searchable Modal) */}
          <PickerTrigger
            icon={Briefcase}
            label="Your Work & Needs"
            value={filters.workType}
            countLabel={`${WORK_PROFILES.length}+ fields`}
            onClick={() => setOpenModal('work')}
          />

          {/* Company / Brand Preference (Searchable Modal) */}
          <PickerTrigger
            icon={Building2}
            label="Company / Brand"
            value={filters.companyPreference}
            countLabel={`${TECH_BRANDS.length}+ brands`}
            onClick={() => setOpenModal('brand')}
          />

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

      {/* Searchable Modals */}
      <SearchPickerModal
        isOpen={openModal === 'device'}
        title="Choose Device Type"
        subtitle="Covers laptops, desktops, phones, microcontrollers, SBCs, lab gear, networking, audio, and more."
        items={DEVICE_TYPES}
        selectedValue={filters.deviceCategory}
        placeholder="Search e.g. microcontroller, ESP32, laptop, oscilloscope, router..."
        onSelect={(deviceCategory) => update({ deviceCategory })}
        onClose={() => setOpenModal(null)}
      />

      <SearchPickerModal
        isOpen={openModal === 'work'}
        title="Choose Your Work or Field"
        subtitle="All professions and fields that depend on computing or electronics devices."
        items={WORK_PROFILES}
        selectedValue={filters.workType}
        placeholder="Search e.g. electronics, embedded, CAD, coding, video editing, medical..."
        onSelect={(workType) => update({ workType })}
        onClose={() => setOpenModal(null)}
      />

      <SearchPickerModal
        isOpen={openModal === 'brand'}
        title="Choose Tech Brand / Company"
        subtitle="Search across global consumer, enterprise, creator, networking, and semiconductor brands."
        items={TECH_BRANDS}
        selectedValue={filters.companyPreference}
        allowAnyLabel="No Preference"
        placeholder="Search e.g. Arduino, Apple, Lenovo, Espressif, Sony, Cisco..."
        onSelect={(companyPreference) => update({ companyPreference })}
        onClose={() => setOpenModal(null)}
      />
    </>
  );
}
