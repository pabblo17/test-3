import { GripVertical, X, Image as ImageIcon } from "lucide-react";
import type { ProductImageUpload } from "~/domain/product-image-upload";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SortableImageItemProps {
  id: string;
  image: ProductImageUpload;
  onRemove: () => void;
  onAltTextChange: (value: string) => void;
}

function SortableImageItem({ id, image, onRemove, onAltTextChange }: SortableImageItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="border rounded p-2 bg-muted/20 flex items-center gap-2">
      <div {...attributes} {...listeners} className="cursor-grab p-1">
        <GripVertical size={16} />
      </div>
      <div className="w-12 h-12 bg-muted rounded flex items-center justify-center overflow-hidden">
        {image.url
          ? <img src={image.url} alt={image.alt_text} className="w-full h-full object-cover" />
          : <ImageIcon size={16} />
        }
      </div>
      <div className="flex-1">
        <input
          type="text"
          value={image.alt_text}
          onChange={(e) => onAltTextChange(e.target.value)}
          placeholder="Alt text"
          className={`w-full px-2 py-1 border rounded text-sm ${!image.alt_text ? "border-red-500" : ""}`}
        />
      </div>
      <button type="button" onClick={onRemove} className="p-1 hover:bg-muted rounded">
        <X size={14} />
      </button>
    </div>
  );
}

interface SortableImageListProps {
  images: ProductImageUpload[];
  onImagesChanged: (images: ProductImageUpload[]) => void;
}

export function SortableImageList({ images, onImagesChanged }: SortableImageListProps) {
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    
    const getImageId = (image: ProductImageUpload, index: number) =>
      `${image.url ?? image.file?.name ?? "img"}-${index}`;
    
    const ids = images.map((img, i) => getImageId(img, i));
    const oldIndex = ids.indexOf(active.id as string);
    const newIndex = ids.indexOf(over.id as string);
    
    const updated = arrayMove(images, oldIndex, newIndex);
    onImagesChanged(updated);
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onImagesChanged(updated);
  };

  const handleAltTextChange = (index: number, altText: string) => {
    const updated = images.map((img, i) => i === index ? { ...img, alt_text: altText } : img);
    onImagesChanged(updated);
  };

  const getImageId = (image: ProductImageUpload, index: number) =>
    `${image.url ?? image.file?.name ?? "img"}-${index}`;

  return (
    <DndContext
      sensors={undefined}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={images.map((img, i) => getImageId(img, i))} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {images.map((image, index) => (
            <SortableImageItem
              key={getImageId(image, index)}
              id={getImageId(image, index)}
              image={image}
              onRemove={() => handleRemove(index)}
              onAltTextChange={(value) => handleAltTextChange(index, value)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
