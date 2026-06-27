import React from "react";

interface SortBarProps {
  totalResults: number;
  searchQuery: string;
  sortBy: string;
  setSortBy: (sort: string) => void;
  viewMode: "grid" | "list";
  setViewMode: (mode: "grid" | "list") => void;
}

export const SortBar: React.FC<SortBarProps> = ({
  totalResults,
  searchQuery,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
}) => {
  const resultText = searchQuery
    ? `${totalResults} ads found for "${searchQuery}"`
    : `${totalResults} ads found`;

  return (
    <div className="sort-bar">
      <span className="result-count">{resultText}</span>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="relevant">Most relevant</option>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <div className="view-toggle">
          <button
            className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
          >
            <i className="ti ti-layout-grid" aria-hidden="true"></i>
          </button>
          <button
            className={`view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
            aria-label="List view"
          >
            <i className="ti ti-list" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>
  );
};
