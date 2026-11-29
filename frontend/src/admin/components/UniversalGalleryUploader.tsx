import React, { useState, useRef } from 'react';
import {
  Upload,
  Crop,
  Trash2,
  ArrowUp,
  ArrowDown,
  Star,
  AlertCircle,
  FolderOpen,
  Image as ImageIcon,
} from 'lucide-react';
import { documentsService, type DocumentItem } from '../../services/documentsService';
import { InteractiveCropModal, type AspectRatioPreset, type CropResult } from './InteractiveCropModal';
import { FileSelectorModal } from './FileSelectorModal';

export interface GalleryItem {
  id: string;
  url: string;
  originalUrl?: string;
  caption?: string;
  altText?: string;
  isCover?: boolean;
  order: number;
  width?: number;
  height?: number;
}

interface UniversalGalleryUploaderProps {
  items: GalleryItem[];
  onChange: (items: GalleryItem[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  aspectRatio?: AspectRatioPreset;
  allowCoverSelection?: boolean;
  sectionContext?: string;
  label?: string;
}

export const UniversalGalleryUploader: React.FC<UniversalGalleryUploaderProps> = ({
  items = [],
  onChange,
  maxFiles = 12,
  maxSizeMB = 20,
  aspectRatio = '16:9',
  allowCoverSelection = true,
  sectionContext = 'Project Gallery',
  label = 'Gallery & Screenshots',
}) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadingFiles, setUploadingFiles] = useState<
    { id: string; name: string; progress: number; error?: string }[]
  >([]);

  // Crop modal state for a specific item
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Upload multiple files
  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    if (items.length + fileArray.length > maxFiles) {
      alert(`Maximum of ${maxFiles} images allowed in gallery.`);
      return;
    }

    const newUploads = fileArray.map((f, idx) => ({
      id: `up-${Date.now()}-${idx}`,
      name: f.name,
      progress: 10,
    }));
    setUploadingFiles((prev) => [...prev, ...newUploads]);

    const newGalleryItems: GalleryItem[] = [];

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const uploadId = newUploads[i].id;

      if (file.size > maxSizeMB * 1024 * 1024) {
        setUploadingFiles((prev) =>
          prev.map((u) => (u.id === uploadId ? { ...u, error: `Exceeds ${maxSizeMB}MB` } : u))
        );
        continue;
      }

      try {
        setUploadingFiles((prev) =>
          prev.map((u) => (u.id === uploadId ? { ...u, progress: 50 } : u))
        );

        const reader = new FileReader();
        const fileData = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('File read error'));
          reader.readAsDataURL(file);
        });

        const uploaded = await documentsService.uploadFile({
          fileName: file.name,
          fileData,
          mimeType: file.type || 'image/jpeg',
          category: 'Projects',
          section: 'projects',
        });

        setUploadingFiles((prev) =>
          prev.map((u) => (u.id === uploadId ? { ...u, progress: 100 } : u))
        );

        const cleanCaption = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
        newGalleryItems.push({
          id: `gal-${Date.now()}-${i}`,
          url: uploaded.fileUrl,
          originalUrl: uploaded.fileUrl,
          caption: cleanCaption,
          altText: cleanCaption,
          isCover: items.length === 0 && newGalleryItems.length === 0,
          order: items.length + newGalleryItems.length + 1,
        });
      } catch (err: any) {
        setUploadingFiles((prev) =>
          prev.map((u) => (u.id === uploadId ? { ...u, error: err.message || 'Upload failed' } : u))
        );
      }
    }

    // Append successful items and clear progress after a moment
    if (newGalleryItems.length > 0) {
      onChange([...items, ...newGalleryItems]);
    }
    setTimeout(() => {
      setUploadingFiles((prev) => prev.filter((u) => u.error));
    }, 2000);
  };

  // Reorder
  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const copy = [...items];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    const updated = copy.map((it, idx) => ({ ...it, order: idx + 1 }));
    onChange(updated);
  };

  // Remove
  const handleRemove = (index: number) => {
    const copy = items.filter((_, idx) => idx !== index);
    const updated = copy.map((it, idx) => ({ ...it, order: idx + 1 }));
    onChange(updated);
  };

  // Set Cover
  const handleSetCover = (index: number) => {
    const updated = items.map((it, idx) => ({
      ...it,
      isCover: idx === index,
    }));
    onChange(updated);
  };

  // Update Caption
  const handleCaptionChange = (index: number, caption: string) => {
    const updated = items.map((it, idx) => (idx === index ? { ...it, caption } : it));
    onChange(updated);
  };

  // Crop completion for individual item
  const handleCropComplete = (result: CropResult) => {
    if (editingItemIndex === null) return;
    const updated = items.map((it, idx) =>
      idx === editingItemIndex
        ? {
            ...it,
            url: result.dataUrl,
            width: result.width,
            height: result.height,
          }
        : it
    );
    onChange(updated);
    setEditingItemIndex(null);
  };

  // Add from Media Library
  const handleMediaSelect = (doc: DocumentItem) => {
    const newItem: GalleryItem = {
      id: `gal-lib-${Date.now()}`,
      url: doc.file_url,
      originalUrl: doc.original_file_url || doc.file_url,
      caption: doc.title,
      altText: doc.title,
      isCover: items.length === 0,
      order: items.length + 1,
      width: doc.dimensions?.width,
      height: doc.dimensions?.height,
    };
    onChange([...items, newItem]);
    setMediaLibraryOpen(false);
  };

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
          <ImageIcon size={14} className="text-indigo-600" />
          <span>{label}</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
            {items.length} / {maxFiles}
          </span>
        </label>
        <span className="text-[10px] font-mono text-gray-400">Reorderable • Individual Cropping</span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
        }}
        className="hidden"
      />

      {/* Multi-Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`p-5 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
          isDragging
            ? 'border-indigo-600 bg-indigo-50/50 scale-[1.01]'
            : 'border-gray-200 hover:border-indigo-400 bg-gray-50/50 hover:bg-gray-50'
        }`}
      >
        <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 text-indigo-600 flex items-center justify-center shadow-xs mb-2">
          <Upload size={18} />
        </div>
        <span className="text-xs font-bold text-gray-900 block">
          Drop multiple images here, or <span className="text-indigo-600 hover:underline">browse files</span>
        </span>
        <span className="text-[11px] text-gray-400 mt-0.5 block">
          PNG, JPEG, WebP • Max {maxSizeMB}MB each
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMediaLibraryOpen(true);
          }}
          className="mt-3 px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-colors shadow-2xs"
        >
          <FolderOpen size={13} className="text-indigo-600" />
          <span>Add from Media Library</span>
        </button>
      </div>

      {/* Active Uploading Progress Items */}
      {uploadingFiles.length > 0 && (
        <div className="space-y-2">
          {uploadingFiles.map((up) => (
            <div
              key={up.id}
              className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
                up.error
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-900'
              }`}
            >
              <div className="min-w-0 flex items-center gap-2">
                {up.error ? (
                  <AlertCircle size={14} className="text-red-500 shrink-0" />
                ) : (
                  <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                )}
                <span className="truncate">{up.name}</span>
                {up.error && <span className="text-red-600 font-bold font-mono">({up.error})</span>}
              </div>
              <span className="font-mono text-[10px] shrink-0">{up.progress}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Gallery Cards Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="p-3 rounded-2xl bg-white border border-gray-200 shadow-xs flex flex-col justify-between gap-2.5 hover:border-indigo-400 transition-all group"
            >
              {/* Image Preview & Cover Badge */}
              <div className="relative h-32 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center">
                <img src={item.url} alt={item.altText || 'Gallery'} className="w-full h-full object-cover" />
                {item.isCover && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-xs flex items-center gap-1">
                    <Star size={10} className="fill-current" /> Cover Image
                  </span>
                )}
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-md text-white font-mono text-[10px]">
                  #{index + 1}
                </span>
              </div>

              {/* Caption Input */}
              <input
                type="text"
                value={item.caption || ''}
                onChange={(e) => handleCaptionChange(index, e.target.value)}
                placeholder="Image caption / alt-text..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-800 bg-gray-50 focus:bg-white focus:outline-none focus:border-indigo-500"
              />

              {/* Card Actions Footer */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-xs">
                {/* Reordering Up/Down */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="p-1 rounded text-gray-400 hover:text-gray-900 disabled:opacity-30"
                    title="Move earlier"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === items.length - 1}
                    className="p-1 rounded text-gray-400 hover:text-gray-900 disabled:opacity-30"
                    title="Move later"
                  >
                    <ArrowDown size={13} />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Crop Button */}
                  <button
                    type="button"
                    onClick={() => setEditingItemIndex(index)}
                    className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center gap-1"
                    title="Crop this gallery image"
                  >
                    <Crop size={12} />
                    <span>Crop</span>
                  </button>

                  {/* Set Cover Toggle */}
                  {allowCoverSelection && !item.isCover && (
                    <button
                      type="button"
                      onClick={() => handleSetCover(index)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 text-[11px] font-medium"
                      title="Set as primary cover"
                    >
                      Set Cover
                    </button>
                  )}

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                    title="Remove image"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Individual Item Crop Modal */}
      {editingItemIndex !== null && items[editingItemIndex] && (
        <InteractiveCropModal
          isOpen={editingItemIndex !== null}
          onClose={() => setEditingItemIndex(null)}
          imageUrl={items[editingItemIndex].originalUrl || items[editingItemIndex].url}
          initialPreset={aspectRatio}
          sectionContext={`${sectionContext} • Image #${editingItemIndex + 1}`}
          onCropComplete={handleCropComplete}
        />
      )}

      {/* Media Library Selector */}
      {mediaLibraryOpen && (
        <FileSelectorModal
          isOpen={mediaLibraryOpen}
          onClose={() => setMediaLibraryOpen(false)}
          onSelect={handleMediaSelect}
          title={`Select Gallery Image for ${label}`}
          allowedTypes={['image']}
          contextSection="projects"
        />
      )}
    </div>
  );
};

export default UniversalGalleryUploader;
