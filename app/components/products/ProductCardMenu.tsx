import { useState } from "react";
import { Pencil, Trash2, MoreVertical } from "lucide-react";

export function ProductCardMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative shrink-0">
      <button onClick={() => setOpen(v => !v)}>
        <MoreVertical size={14} />
      </button>
      {open && (
        <div className="absolute right-0 top-5 z-10 bg-background border rounded shadow-md min-w-[100px]">
          <button onClick={() => setOpen(false)} className="flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-muted">
            <Pencil size={12} /> Edit
          </button>
          <button onClick={() => setOpen(false)} className="flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-muted">
            <Trash2 size={12} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
