import { useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, Trash2, MoreVertical } from "lucide-react";
import { useDeleteProduct } from "~/hooks/useDeleteProduct";
import { EditProductForm } from "../forms/EditProductForm";
import type { Product } from "~/domain/product";

interface ProductCardMenuProps {
  productId: string;
  productName: string;
  product: Product;
  categories: string[];
  units: string[];
}

export function ProductCardMenu({ productId, productName, product, categories, units }: ProductCardMenuProps) {
  const { deleteProduct, isLoading } = useDeleteProduct();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  function handleClose() {
    setOpen(false);
    setConfirming(false);
  }

  return (
    <div className="relative shrink-0">
      <button onClick={() => setOpen(v => !v)}>
        <MoreVertical size={14} />
      </button>
      {open && (
        <div className="absolute right-0 top-5 z-10 bg-background border rounded shadow-md min-w-[120px]">
          <button onClick={() => { handleClose(); setEditOpen(true); }} className="flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-muted">
            <Pencil size={12} /> Edit
          </button>
          <button onClick={() => setConfirming(true)} className="flex items-center gap-2 w-full px-3 py-1.5 text-xs hover:bg-muted">
            <Trash2 size={12} /> Delete
          </button>
        </div>
      )}

      {confirming && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-background border rounded-lg shadow-lg p-6 w-80 flex flex-col gap-4">
            <p className="text-sm font-medium">Delete "{productName}"?</p>
            <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
            <div className="flex gap-2 justify-end">
              <button onClick={handleClose} className="text-sm px-4 py-1.5 border rounded">
                Cancel
              </button>
              <button 
                onClick={() => deleteProduct(productId)}
                disabled={isLoading}
                className="text-sm px-4 py-1.5 bg-foreground text-background rounded disabled:opacity-50"
              >
                {isLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      <EditProductForm
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        categories={categories}
        units={units}
        product={product}
      />
    </div>
  );
}
