import React from 'react';

const FilterBar = ({ filters = [], children }) => {
  return (
    <div className="filter-group">
      {filters.map((filter) => (
        <select
          key={filter.key}
          className="form-control"
          value={filter.value}
          onChange={(e) => filter.onChange(e.target.value)}
          aria-label={filter.label}
        >
          {filter.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ))}
      {children}
    </div>
  );
};

export default FilterBar;
