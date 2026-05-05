import { useState } from "react";
import { Plus } from "lucide-react";

export function ProductOptions() {
  const [search, setSearch] = useState("");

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
    </div>
  );
}
