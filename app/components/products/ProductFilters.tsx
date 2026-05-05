export function ProductFilters() {
  return (
    <div className="space-y-6">
      <div>
        <input
          type="text"
          placeholder="Search products..."
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    </div>
  );
}
