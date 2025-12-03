import React, { useState, useCallback } from "react";

interface FilterSelectProps<T> {
  data: T[];
  filterKey: keyof T;
  filterOptions: string[];
  onResult: (results: T[]) => void;
}

function FilterSelect<T>({
  data,
  filterKey,
  filterOptions,
  onResult,
}: FilterSelectProps<T>) {
  const [filter, setFilter] = useState("");

  const handleFilter = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      setFilter(value);
      const filtered = value
        ? data.filter((item) => String(item[filterKey]) === value)
        : data;
      onResult(filtered);
    },
    [data, filterKey, onResult]
  );

  return (
    <select value={filter} onChange={handleFilter}>
      <option value="">All</option>
      {filterOptions.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default FilterSelect;
