import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { ProductForm } from "../forms/ProductForm";

interface ProductOptionsProps {
  categories: string[];
  units: string[];
  onSearchChange: (search: string) => void;
}

export function ProductOptions({ categories, units, onSearchChange }: ProductOptionsProps) {
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => onSearchChange(search), 300);
    return () => clearTimeout(timer);
  }, [search, onSearchChange]);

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
        categories={categories}
        units={units}
      />
    </div>
  );
}
