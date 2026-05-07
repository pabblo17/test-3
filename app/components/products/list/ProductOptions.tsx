import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { ProductForm } from "../forms/ProductForm";
import { getCategoryLabel } from "~/constants/constants";

interface ProductOptionsProps {
  categories: number[];
  units: number[];
  onSearchChange: (search: string) => void;
  onCategoryChange: (cats: number[]) => void;
}

export function ProductOptions({ categories, units, onSearchChange, onCategoryChange }: ProductOptionsProps) {
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTime, setSearchTime] = useState<number | null>(null);
  const [debounceTime, setDebounceTime] = useState<number | null>(null);

  useEffect(() => {
    const debounceStartTime = performance.now();
    const timer = setTimeout(() => {
      const debounceEndTime = performance.now();
      const queryStartTime = performance.now();
      onSearchChange(search);
      const queryEndTime = performance.now();
      setDebounceTime(debounceEndTime - debounceStartTime);
      setSearchTime(queryEndTime - queryStartTime);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, onSearchChange]);

  function toggleCategory(cat: number) {
    const next = selectedCategories.includes(cat)
      ? selectedCategories.filter(c => c !== cat)
      : [...selectedCategories, cat];
    setSelectedCategories(next);
    onCategoryChange(next);
  }

  return (
    <div className="space-y-6">
      <div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {searchTime !== null && debounceTime !== null && (
          <span className="text-[10px] text-muted-foreground">
            Debounce: {debounceTime.toFixed(0)}ms | Query: {searchTime.toFixed(4)}ms
          </span>
        )}
      </div>

      <div>
        <p className="text-sm font-medium mb-2">Category</p>
        <div className="flex flex-col gap-1">
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              className={`text-left text-sm px-3 py-1.5 rounded-md capitalize transition-colors ${
                selectedCategories.includes(cat)
                  ? "bg-foreground text-background"
                  : "hover:bg-muted text-foreground"
              }`}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
        </div>
      </div>
      
      <button 
        onClick={() => setShowCreateForm(true)}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-foreground text-background rounded-md hover:bg-foreground/90"
      >
        <Plus size={16} />
        Create Product
      </button>

      <ProductForm
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
      />
    </div>
  );
}
