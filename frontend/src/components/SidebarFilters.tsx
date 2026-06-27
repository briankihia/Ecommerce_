import React from "react";
import type { FilterState } from "../types";

interface SidebarFiltersProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

export const SidebarFilters: React.FC<SidebarFiltersProps> = ({
  filters,
  setFilters,
}) => {
  const handleConditionChange = (condition: keyof FilterState["conditions"]) => {
    setFilters((prev) => ({
      ...prev,
      conditions: {
        ...prev.conditions,
        [condition]: !prev.conditions[condition],
      },
    }));
  };

  const handleLocationChange = (location: keyof FilterState["locations"]) => {
    setFilters((prev) => ({
      ...prev,
      locations: {
        ...prev.locations,
        [location]: !prev.locations[location],
      },
    }));
  };

  const handleSellerTypeChange = (sellerType: keyof FilterState["sellerTypes"]) => {
    setFilters((prev) => ({
      ...prev,
      sellerTypes: {
        ...prev.sellerTypes,
        [sellerType]: !prev.sellerTypes[sellerType],
      },
    }));
  };

  const handlePriceChange = (field: "priceMin" | "priceMax", value: string) => {
    // Only allow numbers or empty string
    const cleanValue = value.replace(/[^0-9]/g, "");
    setFilters((prev) => ({
      ...prev,
      [field]: cleanValue,
    }));
  };

  return (
    <div className="sidebar">
      <div className="sidebar-section">
        <h4>Condition</h4>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.conditions.New}
            onChange={() => handleConditionChange("New")}
          />
          New
        </label>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.conditions.Used}
            onChange={() => handleConditionChange("Used")}
          />
          Used
        </label>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.conditions.Refurb}
            onChange={() => handleConditionChange("Refurb")}
          />
          Refurbished
        </label>
      </div>

      <div className="sidebar-section">
        <h4>Price (KSh)</h4>
        <div className="price-inputs">
          <input
            type="text"
            placeholder="Min"
            value={filters.priceMin}
            onChange={(e) => handlePriceChange("priceMin", e.target.value)}
          />
          <input
            type="text"
            placeholder="Max"
            value={filters.priceMax}
            onChange={(e) => handlePriceChange("priceMax", e.target.value)}
          />
        </div>
      </div>

      <div className="sidebar-section">
        <h4>Location</h4>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.locations.Nairobi}
            onChange={() => handleLocationChange("Nairobi")}
          />
          Nairobi
        </label>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.locations.Mombasa}
            onChange={() => handleLocationChange("Mombasa")}
          />
          Mombasa
        </label>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.locations.Kisumu}
            onChange={() => handleLocationChange("Kisumu")}
          />
          Kisumu
        </label>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.locations.Nakuru}
            onChange={() => handleLocationChange("Nakuru")}
          />
          Nakuru
        </label>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.locations.Eldoret}
            onChange={() => handleLocationChange("Eldoret")}
          />
          Eldoret
        </label>
      </div>

      <div className="sidebar-section">
        <h4>Seller type</h4>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.sellerTypes.Individual}
            onChange={() => handleSellerTypeChange("Individual")}
          />
          Individuals
        </label>
        <label className="filter-item">
          <input
            type="checkbox"
            checked={filters.sellerTypes.Shop}
            onChange={() => handleSellerTypeChange("Shop")}
          />
          Shops
        </label>
      </div>
    </div>
  );
};
