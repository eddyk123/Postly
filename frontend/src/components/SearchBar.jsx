import React, { useState } from "react";
import "../styles/SearchBar.css";

export default function SearchBar({ onSearch, onClear }) {
  const [searchParams, setSearchParams] = useState({
    keyword: "",
    minBudget: "",
    maxBudget: "",
    location: "",
    sortBy: "newest"
  });

  const sortOptions = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "budget_high", label: "Highest Budget" },
    { value: "budget_low", label: "Lowest Budget" },
    { value: "due_date", label: "Due Date" }
  ];

  const handleInputChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch(searchParams);
  };

  const handleClear = () => {
    const clearedParams = {
      keyword: "",
      minBudget: "",
      maxBudget: "",
      location: "",
      sortBy: "newest"
    };
    setSearchParams(clearedParams);
    onClear();
  };

  return (
    <div className="search-bar-container">
      <form onSubmit={handleSearch} className="search-form">
        <div className="search-row">
          {/* Keyword Search */}
          <div className="search-field">
            <label htmlFor="keyword">Search Keywords</label>
            <input
              type="text"
              id="keyword"
              placeholder="Search tasks by title, description..."
              value={searchParams.keyword}
              onChange={(e) => handleInputChange("keyword", e.target.value)}
            />
          </div>

          {/* Tag Filter removed */}

          {/* Budget Range */}
          <div className="search-field budget-range">
            <label>Budget Range</label>
            <div className="budget-inputs">
              <input
                type="number"
                placeholder="Min $"
                value={searchParams.minBudget}
                onChange={(e) => handleInputChange("minBudget", e.target.value)}
              />
              <span>to</span>
              <input
                type="number"
                placeholder="Max $"
                value={searchParams.maxBudget}
                onChange={(e) => handleInputChange("maxBudget", e.target.value)}
              />
            </div>
          </div>

          {/* Location Filter */}
          <div className="search-field">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              placeholder="City, state, or address..."
              value={searchParams.location}
              onChange={(e) => handleInputChange("location", e.target.value)}
            />
          </div>

          {/* Sort Options */}
          <div className="search-field">
            <label htmlFor="sortBy">Sort By</label>
            <select
              id="sortBy"
              value={searchParams.sortBy}
              onChange={(e) => handleInputChange("sortBy", e.target.value)}
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="search-actions">
            <button type="submit" className="search-btn">
              Search
            </button>
            <button type="button" onClick={handleClear} className="clear-btn">
              Clear
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
