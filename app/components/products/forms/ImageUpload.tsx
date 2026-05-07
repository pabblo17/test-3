import { useState } from "react";
import { Upload, Image as ImageIcon } from "lucide-react";
import type { ProductImageUpload } from "~/domain/product-image-upload";
import { SortableImageList } from "./SortableImageList";

export type { ProductImageUpload };

interface ImageUploadProps {
  onImagesChanged: (images: ProductImageUpload[]) => void;
  initialImages?: ProductImageUpload[];
  uploadId?: string;
}

export function ImageUpload({ onImagesChanged, initialImages, uploadId = "file-upload" }: ImageUploadProps) {
  const [uploadError, setUploadError] = useState("");
  const [images, setImages] = useState<ProductImageUpload[]>(initialImages ?? []);
  const [isDragOver, setIsDragOver] = useState(false);

  
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    await processFiles(files);
  };

  const handleDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(event.dataTransfer.files);
    await processFiles(files);
  };

  const processFiles = async (files: File[]) => {
    if (files.length === 0) return;

    // Validate all files are JPG
    const invalidFiles = files.filter(file => 
      !file.type.startsWith('image/') || !file.name.toLowerCase().endsWith('.jpg')
    );
    
    if (invalidFiles.length > 0) {
      setUploadError("Only JPG files are allowed");
      return;
    }

    setUploadError("");

    const newImageUploads = files.map((file) => ({
      file,
      alt_text: "",
    }));

    const allImages = [...images, ...newImageUploads];
    setImages(allImages);
    onImagesChanged(allImages);
  };

  const handleAltTextChange = (index: number, altText: string) => {
    const updated = images.map((img, i) => i === index ? { ...img, alt_text: altText } : img);
    setImages(updated);
    onImagesChanged(updated);
  };

  
  return (
    <div className="space-y-3">
      {/* Upload area */}
      <div>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          id={uploadId}
        />
        <label
          htmlFor={uploadId}
          className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 text-center cursor-pointer hover:border-muted-foreground/50 block"
        >
          <Upload size={20} className="mx-auto mb-2 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Upload images</span>
        </label>
        
        {uploadError && (
          <p className="text-xs text-red-500 mt-1">{uploadError}</p>
        )}
      </div>

      {/* Images list */}
      {images.length > 0 && (
        <SortableImageList 
          images={images}
          onImagesChanged={(updated) => {
            setImages(updated);
            onImagesChanged(updated);
          }}
        />
      )}
    </div>
  );
}
