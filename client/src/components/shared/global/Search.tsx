import React, { useState, useCallback } from "react";

interface SearchInputProps<T> {
  data: T[];
  searchKey: keyof T;
  placeholder?: string;
  onResult: (results: T[]) => void;
}

function SearchInput<T>({
  data,
  searchKey,
  placeholder = "Search...",
  onResult,
}: SearchInputProps<T>) {
  const [query, setQuery] = useState("");

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.toLowerCase();
      setQuery(value);
      const filtered = data.filter((item) =>
        String(item[searchKey]).toLowerCase().includes(value)
      );
      onResult(filtered);
    },
    [data, searchKey, onResult]
  );

  return (
    <input
      type="text"
      value={query}
      onChange={handleSearch}
      placeholder={placeholder}
    />
  );
}

export default SearchInput;
