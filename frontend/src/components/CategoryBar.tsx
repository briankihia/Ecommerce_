import React from "react";

interface CategoryBarProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  categories?: string[];
}

const DEFAULT_CATEGORIES = [
  "All",
  "Phones & Tablets",
  "Electronics",
  "Cars",
  "Property",
  "Furniture",
  "Fashion",
  "Jobs",
  "Services",
  "Agriculture",
];

export const CategoryBar: React.FC<CategoryBarProps> = ({
  activeCategory,
  setActiveCategory,
  categories,
}) => {
  const displayCategories = categories || DEFAULT_CATEGORIES;

  return (
    <div className="cats">
      {displayCategories.map((cat) => (
        <a
          key={cat}
          className={activeCategory === cat ? "active" : ""}
          onClick={() => setActiveCategory(cat)}
        >
          {cat}
        </a>
      ))}
    </div>
  );
};
export { DEFAULT_CATEGORIES as CATEGORIES };
