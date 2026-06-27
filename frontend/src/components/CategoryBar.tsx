import React from "react";

interface CategoryBarProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
}

const CATEGORIES = [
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
}) => {
  return (
    <div className="cats">
      {CATEGORIES.map((cat) => (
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
export { CATEGORIES };
