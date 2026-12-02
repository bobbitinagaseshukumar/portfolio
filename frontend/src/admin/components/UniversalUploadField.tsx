import React, { useState, useRef } from 'react';
import {
  Upload,
  Crop,
  Eye,
  FileText,
  Image as ImageIcon,
  Film,
  FileSpreadsheet,
  X,
  RefreshCw,
  FolderOpen,
  AlertCircle,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { documentsService, type DocumentItem } from '../../services/documentsService';
import { mediaCenterService } from '../../services/mediaCenterService';
import { InteractiveCropModal, type AspectRatioPreset, type CropResult } from './InteractiveCropModal';
import { FileSelectorModal } from './FileSelectorModal';
import { PdfViewerModal } from './PdfViewerModal';

export type UploadFieldType = 'image' | 'certificate' | 'resume' | 'document' | 'video' | 'any';

export interface UploadedAssetMetadata {
  fileUrl: string;
  originalUrl?: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  documentId?: string;
}

interface UniversalUploadFieldProps {
  value?: string;
  onChange: (fileUrl: string, metadata?: UploadedAssetMetadata) => void;
  type?: UploadFieldType;
  label?: string;
  helperText?: string;
  sectionContext?: string;
  aspectRatio?: AspectRatioPreset;
  allowPresets?: AspectRatioPreset[];
  circularPreview?: boolean;
  maxSizeMB?: number;
  accept?: string;
  allowMediaLibrary?: boolean;
  allowCrop?: boolean;
}

export const UniversalUploadField: React.FC<UniversalUploadFieldProps> = ({
  value = '',
  onChange,
  type = 'image',
  label,
  helperText,
  sectionContext,
  aspectRatio = 'free',
  allowPresets,
  circularPreview = false,
  maxSizeMB = 25,
  accept,
  allowMediaLibrary = true,
  allowCrop = true,
}) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Active file details
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [documentId, setDocumentId] = useState<string>('');
  const [dimensions, setDimensions] = useState<{ width?: number; height?: number }>({});

  // Modals state
  const [cropModalOpen, setCropModalOpen] = useState<boolean>(false);
  const [cropSourceUrl, setCropSourceUrl] = useState<string>('');
  const [pendingOriginalImage, setPendingOriginalImage] = useState<{
    fileName: string;
    fileData: string;
    mimeType: string;
    fileSize: number;
  } | null>(null);
  const [mediaLibraryOpen, setMediaLibraryOpen] = useState<boolean>(false);
  const [pdfViewerOpen, setPdfViewerOpen] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Resolved accept types
  const resolveAccept = () => {
    if (accept) return accept;
    switch (type) {
      case 'image':
        return 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
      case 'certificate':
        return 'image/png,image/jpeg,image/webp,application/pdf';
      case 'resume':
        return 'application/pdf';
      case 'video':
        return 'video/mp4,video/webm,video/quicktime';
      case 'document':
        return 'application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain';
      case 'any':
      default:
        return '*/*';
    }
  };

  const lowerVal = value.toLowerCase();
  const isPdf = type === 'resume' || lowerVal.endsWith('.pdf') || lowerVal.includes('application/pdf');
  const isVideo = type === 'video' || Boolean(lowerVal.match(/\.(mp4|webm|mov)(\?|$)/i)) || lowerVal.startsWith('data:video/');
  const isDocExtension = Boolean(lowerVal.match(/\.(doc|docx|xls|xlsx|ppt|pptx|txt|csv)(\?|$)/i));
  const isImage = !isPdf && !isVideo && !isDocExtension && (type === 'image' || type === 'certificate' || lowerVal.startsWith('data:image/') || Boolean(lowerVal.match(/\.(png|jpg|jpeg|webp|gif|svg)(\?|$)/i)));

  // Process selected local file
  const handleFileProcess = async (file: File) => {
    setUploadError(null);

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setUploadError(`File exceeds maximum size of ${maxSizeMB}MB.`);
      return;
    }

    // Prohibit unsafe extensions
    if (file.name.match(/\.(exe|sh|bat|cmd|vbs|js|msi|dll|php|py)$/i)) {
      setUploadError('Executable and script file types are strictly prohibited.');
      return;
    }

    const isImageFile =
      file.type.startsWith('image/') ||
      Boolean(file.name.match(/\.(png|jpg|jpeg|webp|gif)$/i));

    setIsUploading(true);
    setUploadProgress(25);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const fileData = reader.result as string;

        // Mandatory workflow for newly uploaded images: open Crop Studio BEFORE saving/applying
        if (isImageFile && allowCrop && type !== 'resume') {
          setPendingOriginalImage({
            fileName: file.name,
            fileData,
            mimeType: file.type || 'image/png',
            fileSize: file.size,
          });
          setFileName(file.name);
          setCropSourceUrl(fileData);
          setCropModalOpen(true);
          setIsUploading(false);
          setUploadProgress(null);
          return;
        }

        setUploadProgress(65);
        // Upload PDF/document/video cleanly to persistent storage
        const res = await documentsService.uploadFile({
          fileName: file.name,
          fileData,
          mimeType: file.type || 'application/octet-stream',
          category: sectionContext || undefined,
          section: sectionContext?.toLowerCase() || undefined,
        });

        setUploadProgress(100);
        setFileName(file.name);
        setFileSize(file.size);
        if (res.documentId) {
          setDocumentId(res.documentId);
        }

        onChange(res.fileUrl, {
          fileUrl: res.fileUrl,
          originalUrl: res.fileUrl,
          fileName: file.name,
          fileSizeBytes: res.fileSizeBytes || file.size,
          mimeType: file.type || res.mimeType,
          documentId: res.documentId,
        });
      } catch (err: any) {
        setUploadError(err.message || 'File upload failed. Please try again.');
      } finally {
        setIsUploading(false);
        setUploadProgress(null);
      }
    };

    reader.onerror = () => {
      setIsUploading(false);
      setUploadProgress(null);
      setUploadError('Error reading file from disk.');
    };

    reader.readAsDataURL(file);
  };

  // Drag and drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileProcess(files[0]);
    }
  };

  // Crop completion callback: persists original + cropped asset separately in Neon Object Store
  const handleCropComplete = async (cropResult: CropResult) => {
    setCropModalOpen(false);
    setIsUploading(true);
    setUploadProgress(55);
    setUploadError(null);

    try {
      const targetName = (pendingOriginalImage?.fileName || fileName || 'image').replace(/\.[^/.]+$/, '');
      const saved = await mediaCenterService.uploadCroppedImage({
        fileName: `${targetName}.${cropResult.format}`,
        originalFileName: pendingOriginalImage?.fileName || fileName || `${targetName}.png`,
        originalFileData: pendingOriginalImage?.fileData,
        originalMimeType: pendingOriginalImage?.mimeType,
        croppedDataUrl: cropResult.dataUrl,
        mimeType: cropResult.mimeType,
        width: cropResult.width,
        height: cropResult.height,
        category: sectionContext ? `${sectionContext} Images` : 'Custom Images',
        sectionContext: sectionContext || null,
        cropMetadata: cropResult.cropMetadata,
      });

      setUploadProgress(100);
      setDimensions({ width: cropResult.width, height: cropResult.height });
      setFileSize(saved.asset.fileSize);
      setFileName(saved.asset.fileName);
      setPendingOriginalImage(null);
      setCropSourceUrl(saved.originalPublicUrl || saved.asset.publicUrl);

      onChange(saved.asset.publicUrl, {
        fileUrl: saved.asset.publicUrl,
        originalUrl: saved.originalPublicUrl || saved.asset.publicUrl,
        fileName: saved.asset.fileName,
        fileSizeBytes: saved.asset.fileSize,
        mimeType: saved.asset.mimeType,
        width: cropResult.width,
        height: cropResult.height,
        aspectRatio: cropResult.aspectRatio,
        documentId: saved.asset.id,
      });
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to persist cropped image.');
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  // Select from media library callback
  const handleMediaSelect = (item: DocumentItem) => {
    setFileName(item.file_name);
    setFileSize(item.file_size_bytes);
    setDocumentId(item.id);
    if (item.dimensions) {
      setDimensions(item.dimensions);
    }
    onChange(item.file_url, {
      fileUrl: item.file_url,
      originalUrl: item.original_file_url || item.file_url,
      fileName: item.file_name,
      fileSizeBytes: item.file_size_bytes,
      mimeType: item.mime_type,
      width: item.dimensions?.width,
      height: item.dimensions?.height,
      documentId: item.id,
    });
    setMediaLibraryOpen(false);
  };

  // Remove current file
  const handleRemove = () => {
    onChange('', undefined);
    setFileName('');
    setFileSize(0);
    setDocumentId('');
    setDimensions({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2 text-left">
      {/* Label and Badge Header */}
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
            {type === 'image' && <ImageIcon size={13} className="text-indigo-600" />}
            {type === 'certificate' && <Sparkles size={13} className="text-purple-600" />}
            {type === 'resume' && <FileText size={13} className="text-emerald-600" />}
            {type === 'video' && <Film size={13} className="text-rose-600" />}
            {type === 'document' && <FileSpreadsheet size={13} className="text-cyan-600" />}
            <span>{label}</span>
          </label>
          <span className="text-[10px] font-mono text-gray-400">Max {maxSizeMB}MB</span>
        </div>
      )}

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={resolveAccept()}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFileProcess(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      {/* Error Banner */}
      {uploadError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0 text-red-500" />
            <span>{uploadError}</span>
          </div>
          <button
            onClick={() => setUploadError(null)}
            className="text-red-400 hover:text-red-700 text-xs font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Uploading Progress State */}
      {isUploading && (
        <div className="p-5 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
            <span className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <span>Uploading &amp; Verifying Asset...</span>
            </span>
            <span className="font-mono">{uploadProgress}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-indigo-200 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Active File Card Display */}
      {value && !isUploading ? (
        <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-indigo-400 transition-all">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Visual Thumbnail */}
            {isImage && !isPdf ? (
              <div
                className={`w-16 h-16 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center relative shadow-xs ${
                  circularPreview ? 'rounded-full' : ''
                }`}
              >
                <img
                  src={value}
                  alt={fileName || 'Asset Preview'}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : isPdf ? (
              <div className="w-16 h-16 rounded-xl bg-red-50 border border-red-200 text-red-600 flex flex-col items-center justify-center shrink-0">
                <FileText size={24} />
                <span className="text-[9px] font-mono font-bold mt-0.5">PDF</span>
              </div>
            ) : isVideo ? (
              <div className="w-16 h-16 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 flex flex-col items-center justify-center shrink-0">
                <Film size={24} />
                <span className="text-[9px] font-mono font-bold mt-0.5">VIDEO</span>
              </div>
            ) : (
              <div className="w-16 h-16 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex flex-col items-center justify-center shrink-0">
                <FileSpreadsheet size={24} />
                <span className="text-[9px] font-mono font-bold mt-0.5">DOC</span>
              </div>
            )}

            {/* Asset Metadata */}
            <div className="min-w-0">
              <span className="block text-xs font-bold text-gray-900 truncate">
                {fileName ||
                  (value.startsWith('data:')
                    ? isPdf
                      ? 'Embedded PDF Document'
                      : isVideo
                      ? 'Embedded Video'
                      : 'Embedded Image'
                    : value.split('/').pop()?.split('?')[0]) ||
                  'Active Asset'}
              </span>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                {fileSize > 0 && (
                  <span className="text-[10px] font-mono text-gray-500">
                    {fileSize > 1024 * 1024
                      ? `${(fileSize / (1024 * 1024)).toFixed(1)} MB`
                      : `${Math.round(fileSize / 1024)} KB`}
                  </span>
                )}
                {dimensions.width && dimensions.height && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-gray-100 text-gray-700">
                    {dimensions.width}×{dimensions.height}
                  </span>
                )}
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                  Ready
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {/* Image Crop Action */}
            {isImage && !isPdf && allowCrop && (
              <button
                type="button"
                onClick={() => {
                  setCropSourceUrl(value);
                  setCropModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition-colors"
                title="Crop and frame this image"
              >
                <Crop size={13} />
                <span>Crop / Edit</span>
              </button>
            )}

            {/* PDF Preview Action */}
            {isPdf && (
              <button
                type="button"
                onClick={() => setPdfViewerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 transition-colors"
                title="Preview document in viewer"
              >
                <Eye size={13} />
                <span>Preview PDF</span>
              </button>
            )}

            {/* Video Preview Action */}
            {isVideo && (
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold border border-purple-200 transition-colors"
              >
                <ExternalLink size={13} />
                <span>Play Video</span>
              </a>
            )}

            {/* Replace Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              title="Replace file"
            >
              <RefreshCw size={14} />
            </button>

            {/* Remove Button */}
            <button
              type="button"
              onClick={handleRemove}
              className="p-2 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
              title="Remove file"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      ) : !isUploading ? (
        /* Empty Dropzone State */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`p-6 sm:p-8 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
            isDragging
              ? 'border-indigo-600 bg-indigo-50/50 scale-[1.01]'
              : 'border-gray-200 hover:border-indigo-400 bg-gray-50/50 hover:bg-gray-50'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-indigo-600 shadow-xs mb-3 group-hover:scale-110 transition-transform">
            <Upload size={20} />
          </div>

          <div className="space-y-1">
            <span className="block text-xs font-bold text-gray-900">
              Drag &amp; drop file here, or{' '}
              <span className="text-indigo-600 hover:underline">browse files</span>
            </span>
            <span className="block text-[11px] text-gray-500">
              {type === 'image' && `Images with section cropping (${aspectRatio} ratio)`}
              {type === 'certificate' && 'Certificate image (crop supported) or official PDF'}
              {type === 'resume' && 'Official resume dossier in PDF format'}
              {type === 'video' && 'MP4 or WebM video presentation'}
              {type === 'document' && 'PDF, DOCX, XLSX, or plain text'}
              {type === 'any' && 'All standard media and document formats'}
            </span>
          </div>

          {/* Optional Action to select from existing media library */}
          {allowMediaLibrary && (
            <div className="mt-4 pt-3 border-t border-gray-200/80 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMediaLibraryOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <FolderOpen size={13} className="text-indigo-600" />
                <span>Choose from Media Library</span>
              </button>
            </div>
          )}
        </div>
      ) : null}

      {/* Helper text footer */}
      {helperText && <p className="text-[11px] text-gray-400 mt-1">{helperText}</p>}

      {/* 1. Interactive Cropping Modal */}
      {cropModalOpen && (
        <InteractiveCropModal
          isOpen={cropModalOpen}
          onClose={() => setCropModalOpen(false)}
          imageUrl={cropSourceUrl || value}
          initialPreset={aspectRatio}
          allowPresets={allowPresets}
          showCircularMask={circularPreview}
          sectionContext={sectionContext || label}
          onCropComplete={handleCropComplete}
        />
      )}

      {/* 2. Media Library Selector Modal */}
      {mediaLibraryOpen && (
        <FileSelectorModal
          isOpen={mediaLibraryOpen}
          onClose={() => setMediaLibraryOpen(false)}
          onSelect={handleMediaSelect}
          title={`Select Asset for ${label || 'Upload Field'}`}
          allowedTypes={
            type === 'image'
              ? ['image']
              : type === 'certificate'
              ? ['image', 'pdf']
              : type === 'resume'
              ? ['pdf']
              : type === 'video'
              ? ['video']
              : ['all']
          }
          contextSection={sectionContext}
        />
      )}

      {/* 3. PDF Viewer Modal */}
      {pdfViewerOpen && (
        <PdfViewerModal
          isOpen={pdfViewerOpen}
          onClose={() => setPdfViewerOpen(false)}
          documentId={documentId || value}
          title={fileName || label || 'Document Viewer'}
          fileUrl={value}
        />
      )}
    </div>
  );
};

export default UniversalUploadField;
