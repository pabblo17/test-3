import { useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import type { ProductImageUpload } from "~/domain/product-image-upload";

export type { ProductImageUpload };

interface ImageUploadProps {
  onImagesChanged: (images: ProductImageUpload[]) => void;
  initialImages?: ProductImageUpload[];
}

export function ImageUpload({ onImagesChanged, initialImages }: ImageUploadProps) {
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

  const handleRemoveImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
    onImagesChanged(updated);
  };

  return (
    <div className="space-y-3">
      {/* Upload button */}
      <div>
        <label className="block">
          <div
            className={`border-2 border-dashed rounded-lg p-4 cursor-pointer transition-colors ${
              isDragOver
                ? "border-primary bg-primary/10"
                : "border-muted-foreground/25 hover:border-muted-foreground/50"
            }`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center gap-2">
              <Upload size={20} className="text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {isDragOver ? "Drop images here" : "Click to upload or drag & drop JPG images"}
              </p>
            </div>
            <input
              type="file"
              accept=".jpg,image/jpeg"
              multiple
              onChange={handleFileSelect}
              disabled={false}
              className="hidden"
              onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
              onDrop={(e) => { e.preventDefault(); e.stopPropagation(); }}
            />
          </div>
        </label>
        
        {uploadError && (
          <p className="text-xs text-red-500 mt-1">{uploadError}</p>
        )}
      </div>

      {/* Images list */}
      {images.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium">Uploaded Images ({images.length})</p>
          {images.map((image, index) => (
            <div key={`${image.url || image.file?.name}-${index}`} className="border rounded-lg p-3 bg-muted/30">
              <div className="space-y-2">
                {/* Compact 2-column layout */}
                <div className="flex gap-3">
                  <div className="w-16 h-16 bg-muted rounded flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {image.url
                      ? <img src={image.url} alt={image.alt_text} className="w-full h-full object-cover rounded" />
                      : <ImageIcon size={20} className="text-muted-foreground" />
                    }
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-foreground">{image.url || image.file?.name}</p>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="p-1 hover:bg-muted rounded"
                      >
                        <X size={14} />
                      </button>
                      </div>
                    <div className="space-y-1">
                      <input
                        type="text"
                        value={image.alt_text}
                        onChange={(e) => handleAltTextChange(index, e.target.value)}
                        placeholder={`Describe ${image.url || image.file?.name}...`}
                        className={`w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary ${
                          !image.alt_text ? "border-red-500" : ""
                        }`}
                      />
                      {!image.alt_text && (
                        <p className="text-xs text-red-500">Alt text is required</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
