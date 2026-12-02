import React, { useState, useEffect, useCallback, useRef } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import {
  X,
  Crop as CropIcon,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Check,
  Circle,
  Square,
  Sparkles,
  Move,
  Sliders,
} from 'lucide-react';

export type AspectRatioPreset =
  | 'original'
  | 'free'
  | '1:1'
  | '4:5'
  | '3:4'
  | '2:3'
  | '3:2'
  | '4:3'
  | '16:9'
  | '21:9'
  | 'a4-portrait'
  | 'a4-landscape';

export type CropOutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';

export interface CropResult {
  dataUrl: string;
  width: number;
  height: number;
  aspectRatio: string;
  sizeBytes: number;
  mimeType: CropOutputFormat;
  format: 'webp' | 'jpeg' | 'png';
  cropMetadata: {
    preset: AspectRatioPreset;
    zoom: number;
    rotation: number;
    flipH: boolean;
    flipV: boolean;
    quality: number;
    pixelArea: Area | null;
  };
}

interface InteractiveCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  initialPreset?: AspectRatioPreset;
  allowPresets?: AspectRatioPreset[];
  showCircularMask?: boolean;
  title?: string;
  sectionContext?: string;
  onCropComplete: (result: CropResult) => void;
}

const PRESET_CONFIG: Record<
  AspectRatioPreset,
  { label: string; ratio: number | null; description: string; shortLabel: string }
> = {
  original: { label: 'Original', ratio: null, description: 'Matches source image aspect ratio', shortLabel: 'Orig' },
  free: { label: 'Free Crop', ratio: null, description: 'Drag corner handles freely', shortLabel: 'Free' },
  '1:1': { label: '1:1 Square', ratio: 1, description: 'Profile avatars & square tiles', shortLabel: '1:1' },
  '4:5': { label: '4:5 Portrait', ratio: 4 / 5, description: 'About & portrait frames', shortLabel: '4:5' },
  '3:4': { label: '3:4 Portrait', ratio: 3 / 4, description: 'Vertical cards & posters', shortLabel: '3:4' },
  '2:3': { label: '2:3 Portrait', ratio: 2 / 3, description: 'Tall editorial visuals', shortLabel: '2:3' },
  '3:2': { label: '3:2 Landscape', ratio: 3 / 2, description: 'Classic photography framing', shortLabel: '3:2' },
  '4:3': { label: '4:3 Landscape', ratio: 4 / 3, description: 'Certificates & achievements', shortLabel: '4:3' },
  '16:9': { label: '16:9 Landscape', ratio: 16 / 9, description: 'Hero & project thumbnails', shortLabel: '16:9' },
  '21:9': { label: '21:9 Wide', ratio: 21 / 9, description: 'Ultra-wide banners & backgrounds', shortLabel: '21:9' },
  'a4-portrait': { label: 'A4 Portrait', ratio: 1 / 1.414, description: 'Academic portrait sheets', shortLabel: 'A4 V' },
  'a4-landscape': { label: 'A4 Landscape', ratio: 1.414, description: 'Horizontal certificates', shortLabel: 'A4 H' },
};

const ALL_PRESETS: AspectRatioPreset[] = [
  'original',
  'free',
  '1:1',
  '4:5',
  '3:4',
  '2:3',
  '3:2',
  '4:3',
  '16:9',
  '21:9',
];

export function suggestPresetForSection(context?: string): AspectRatioPreset {
  if (!context) return 'free';
  const c = context.toLowerCase();
  if (c.includes('profile') || c.includes('avatar') || c.includes('logo')) return '1:1';
  if (c.includes('hero') || c.includes('thumbnail') || c.includes('project')) return '16:9';
  if (c.includes('background') || c.includes('banner')) return '21:9';
  if (c.includes('certificate') || c.includes('achievement') || c.includes('education')) return '4:3';
  if (c.includes('about') || c.includes('portrait')) return '4:5';
  return 'free';
}

function getRadianAngle(degreeValue: number) {
  return (degreeValue * Math.PI) / 180;
}

function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation);
  return {
    width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  };
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

async function renderCroppedCanvasDataUrl(params: {
  imageSrc: string;
  pixelCrop: Area;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  format: CropOutputFormat;
  quality: number;
}): Promise<{ dataUrl: string; width: number; height: number; sizeBytes: number }> {
  const image = await loadHtmlImage(params.imageSrc);
  const rotCanvas = document.createElement('canvas');
  const rotCtx = rotCanvas.getContext('2d');
  if (!rotCtx) throw new Error('Canvas 2D context unavailable.');

  const rotRad = getRadianAngle(params.rotation);
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(image.naturalWidth, image.naturalHeight, params.rotation);
  rotCanvas.width = Math.max(1, Math.round(bBoxWidth));
  rotCanvas.height = Math.max(1, Math.round(bBoxHeight));

  rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
  rotCtx.rotate(rotRad);
  rotCtx.scale(params.flipH ? -1 : 1, params.flipV ? -1 : 1);
  rotCtx.translate(-image.naturalWidth / 2, -image.naturalHeight / 2);
  rotCtx.drawImage(image, 0, 0);

  const cropX = Math.max(0, Math.round(params.pixelCrop.x));
  const cropY = Math.max(0, Math.round(params.pixelCrop.y));
  const cropW = Math.max(1, Math.round(params.pixelCrop.width));
  const cropH = Math.max(1, Math.round(params.pixelCrop.height));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cropW;
  outCanvas.height = cropH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) throw new Error('Output canvas 2D context unavailable.');

  if (params.format === 'image/jpeg') {
    outCtx.fillStyle = '#FFFFFF';
    outCtx.fillRect(0, 0, cropW, cropH);
  }

  outCtx.drawImage(rotCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  const dataUrl =
    params.format === 'image/png'
      ? outCanvas.toDataURL('image/png')
      : outCanvas.toDataURL(params.format, params.quality);
  const sizeBytes = Math.round(((dataUrl.split(',')[1] || '').length * 3) / 4);

  return { dataUrl, width: cropW, height: cropH, sizeBytes };
}

export const InteractiveCropModal: React.FC<InteractiveCropModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  initialPreset,
  allowPresets,
  showCircularMask = false,
  title = 'Image Crop & Precision Framing Studio',
  sectionContext,
  onCropComplete,
}) => {
  const suggested = suggestPresetForSection(sectionContext);
  const resolvedInitial: AspectRatioPreset = initialPreset || suggested || 'free';
  const presetList: AspectRatioPreset[] = allowPresets && allowPresets.length > 0 ? allowPresets : ALL_PRESETS;

  const [selectedPreset, setSelectedPreset] = useState<AspectRatioPreset>(resolvedInitial);
  const [isCircleMask, setIsCircleMask] = useState<boolean>(showCircularMask);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [outputFormat, setOutputFormat] = useState<CropOutputFormat>('image/webp');
  const [quality, setQuality] = useState<number>(0.92);

  // Source metadata & live preview
  const [naturalDims, setNaturalDims] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [outputDims, setOutputDims] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [approxBytes, setApproxBytes] = useState<number>(0);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Interactive Free-Crop box in % (0..100) when selectedPreset === 'free'
  const [freeBox, setFreeBox] = useState<{ x: number; y: number; w: number; h: number }>({
    x: 10,
    y: 10,
    w: 80,
    h: 80,
  });
  const freeCanvasRef = useRef<HTMLDivElement | null>(null);
  const dragModeRef = useRef<{
    type: 'move' | 'nw' | 'ne' | 'sw' | 'se';
    startX: number;
    startY: number;
    startBox: { x: number; y: number; w: number; h: number };
  } | null>(null);

  useEffect(() => {
    if (!isOpen || !imageUrl) return;
    setLoadError(null);
    setSelectedPreset(initialPreset || suggestPresetForSection(sectionContext));
    setIsCircleMask(showCircularMask);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setFreeBox({ x: 8, y: 8, w: 84, h: 84 });

    loadHtmlImage(imageUrl)
      .then((img) => {
        setNaturalDims({ width: img.naturalWidth, height: img.naturalHeight });
      })
      .catch(() => {
        setLoadError('Unable to decode selected image file. Please try another PNG, JPEG, or WebP.');
      });
  }, [isOpen, imageUrl, initialPreset, sectionContext, showCircularMask]);

  const effectiveAspectRatio: number | undefined = (() => {
    if (selectedPreset === 'original' && naturalDims.width > 0 && naturalDims.height > 0) {
      return naturalDims.width / naturalDims.height;
    }
    if (selectedPreset === 'free') return undefined;
    return PRESET_CONFIG[selectedPreset]?.ratio || undefined;
  })();

  // Sync freeBox into croppedAreaPixels whenever free mode parameters change
  useEffect(() => {
    if (!isOpen || selectedPreset !== 'free' || naturalDims.width === 0) return;
    const rotated = rotateSize(naturalDims.width, naturalDims.height, rotation);
    const area: Area = {
      x: Math.round((freeBox.x / 100) * rotated.width),
      y: Math.round((freeBox.y / 100) * rotated.height),
      width: Math.max(10, Math.round((freeBox.w / 100) * rotated.width)),
      height: Math.max(10, Math.round((freeBox.h / 100) * rotated.height)),
    };
    setCroppedAreaPixels(area);
  }, [isOpen, selectedPreset, freeBox, naturalDims, rotation]);

  const handleEasyCropComplete = useCallback((_croppedArea: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  // Re-generate before/after live preview whenever crop/rotation/flip/format changes
  useEffect(() => {
    if (!isOpen || !imageUrl || !croppedAreaPixels || croppedAreaPixels.width <= 0) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await renderCroppedCanvasDataUrl({
          imageSrc: imageUrl,
          pixelCrop: croppedAreaPixels,
          rotation,
          flipH,
          flipV,
          format: outputFormat,
          quality,
        });
        if (!cancelled) {
          setPreviewUrl(res.dataUrl);
          setOutputDims({ width: res.width, height: res.height });
          setApproxBytes(res.sizeBytes);
        }
      } catch {
        // Ignore transient preview failures while dragging
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, imageUrl, croppedAreaPixels, rotation, flipH, flipV, outputFormat, quality]);

  // Free crop pointer events
  useEffect(() => {
    if (selectedPreset !== 'free') return;
    const onPointerMove = (e: PointerEvent) => {
      const state = dragModeRef.current;
      const boxEl = freeCanvasRef.current;
      if (!state || !boxEl) return;
      const rect = boxEl.getBoundingClientRect();
      const dxPct = ((e.clientX - state.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - state.startY) / rect.height) * 100;
      const b = state.startBox;

      if (state.type === 'move') {
        const nx = Math.min(Math.max(0, b.x + dxPct), 100 - b.w);
        const ny = Math.min(Math.max(0, b.y + dyPct), 100 - b.h);
        setFreeBox({ ...b, x: nx, y: ny });
      } else if (state.type === 'se') {
        setFreeBox({
          ...b,
          w: Math.max(12, Math.min(100 - b.x, b.w + dxPct)),
          h: Math.max(12, Math.min(100 - b.y, b.h + dyPct)),
        });
      } else if (state.type === 'nw') {
        const nx = Math.max(0, Math.min(b.x + b.w - 12, b.x + dxPct));
        const ny = Math.max(0, Math.min(b.y + b.h - 12, b.y + dyPct));
        setFreeBox({ x: nx, y: ny, w: b.w + (b.x - nx), h: b.h + (b.y - ny) });
      } else if (state.type === 'ne') {
        const ny = Math.max(0, Math.min(b.y + b.h - 12, b.y + dyPct));
        setFreeBox({
          x: b.x,
          y: ny,
          w: Math.max(12, Math.min(100 - b.x, b.w + dxPct)),
          h: b.h + (b.y - ny),
        });
      } else if (state.type === 'sw') {
        const nx = Math.max(0, Math.min(b.x + b.w - 12, b.x + dxPct));
        setFreeBox({
          x: nx,
          y: b.y,
          w: b.w + (b.x - nx),
          h: Math.max(12, Math.min(100 - b.y, b.h + dyPct)),
        });
      }
    };
    const onPointerUp = () => {
      dragModeRef.current = null;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [selectedPreset]);

  const handleResetAll = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setFreeBox({ x: 8, y: 8, w: 84, h: 84 });
  };

  const handleSaveCropped = async () => {
    if (!croppedAreaPixels || isRendering) return;
    setIsRendering(true);
    try {
      const rendered = await renderCroppedCanvasDataUrl({
        imageSrc: imageUrl,
        pixelCrop: croppedAreaPixels,
        rotation,
        flipH,
        flipV,
        format: outputFormat,
        quality,
      });
      const fmt = outputFormat.split('/')[1] as 'webp' | 'jpeg' | 'png';
      onCropComplete({
        dataUrl: rendered.dataUrl,
        width: rendered.width,
        height: rendered.height,
        aspectRatio: selectedPreset,
        sizeBytes: rendered.sizeBytes,
        mimeType: outputFormat,
        format: fmt,
        cropMetadata: {
          preset: selectedPreset,
          zoom,
          rotation,
          flipH,
          flipV,
          quality,
          pixelArea: croppedAreaPixels,
        },
      });
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to render final cropped image.');
    } finally {
      setIsRendering(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Mandatory Image Crop and Edit Studio"
    >
      <div className="flex flex-col bg-white border border-[#CBD5E1] rounded-2xl w-full max-w-6xl max-h-[94vh] overflow-hidden shadow-2xl">
        {/* Top Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#315EFB] to-[#6366F1] text-white flex items-center justify-center shadow-xs">
              <CropIcon size={17} />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-[#0F172A]">{title}</h3>
                {sectionContext && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-mono font-bold text-indigo-700">
                    Usage: {sectionContext} (Suggested {PRESET_CONFIG[suggested].shortLabel})
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#64748B]">
                Crop, rotate, zoom, flip, and optimize before saving to persistent Neon storage.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Workspace 3-Zone Area */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Quick Tools Strip */}
          <div className="flex lg:flex-col items-center justify-center lg:justify-start gap-2 p-2.5 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(4, Number((z + 0.2).toFixed(2))))}
              title="Zoom In"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-indigo-400 text-[#0F172A] shadow-2xs cursor-pointer"
            >
              <ZoomIn size={16} />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
              title="Zoom Out"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-indigo-400 text-[#0F172A] shadow-2xs cursor-pointer"
            >
              <ZoomOut size={16} />
            </button>
            <div className="w-px h-5 lg:w-6 lg:h-px bg-[#E2E8F0]" />
            <button
              type="button"
              onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
              title="Rotate Left 90°"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-indigo-400 text-[#0F172A] shadow-2xs cursor-pointer"
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              title="Rotate Right 90°"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-indigo-400 text-[#0F172A] shadow-2xs cursor-pointer"
            >
              <RotateCw size={16} />
            </button>
            <div className="w-px h-5 lg:w-6 lg:h-px bg-[#E2E8F0]" />
            <button
              type="button"
              onClick={() => setFlipH((f) => !f)}
              title="Flip Horizontally"
              className={`p-2.5 rounded-xl border shadow-2xs cursor-pointer ${
                flipH
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-[#E2E8F0] hover:border-indigo-400 text-[#0F172A]'
              }`}
            >
              <FlipHorizontal size={16} />
            </button>
            <button
              type="button"
              onClick={() => setFlipV((f) => !f)}
              title="Flip Vertically"
              className={`p-2.5 rounded-xl border shadow-2xs cursor-pointer ${
                flipV
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white border-[#E2E8F0] hover:border-indigo-400 text-[#0F172A]'
              }`}
            >
              <FlipVertical size={16} />
            </button>
            <div className="w-px h-5 lg:w-6 lg:h-px bg-[#E2E8F0]" />
            <button
              type="button"
              onClick={handleResetAll}
              title="Reset Crop & Transforms"
              className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-rose-400 text-rose-600 shadow-2xs cursor-pointer"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {/* Center Interactive Cropper */}
          <div className="flex-1 flex flex-col bg-[#0F172A] relative min-h-[340px] lg:min-h-[460px] overflow-hidden">
            {loadError ? (
              <div className="m-auto p-6 bg-white rounded-2xl border border-rose-200 text-center max-w-sm">
                <p className="text-xs font-bold text-rose-700 mb-2">{loadError}</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-bold"
                >
                  Close Editor
                </button>
              </div>
            ) : selectedPreset === 'free' ? (
              <div className="flex-1 flex items-center justify-center p-6 relative select-none">
                <div
                  ref={freeCanvasRef}
                  className="relative inline-block max-w-full max-h-[58vh] overflow-hidden rounded-lg shadow-2xl border border-slate-700 bg-slate-900"
                >
                  <img
                    src={imageUrl}
                    alt="Free crop source"
                    style={{
                      transform: `rotate(${rotation}deg) scale(${flipH ? -zoom : zoom}, ${flipV ? -zoom : zoom})`,
                      transition: 'transform 120ms ease-out',
                      maxHeight: '56vh',
                      maxWidth: '100%',
                      display: 'block',
                    }}
                    draggable={false}
                  />
                  {/* Dark outer scrim + draggable free crop rectangle */}
                  <div
                    style={{
                      left: `${freeBox.x}%`,
                      top: `${freeBox.y}%`,
                      width: `${freeBox.w}%`,
                      height: `${freeBox.h}%`,
                      boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.62)',
                    }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      dragModeRef.current = {
                        type: 'move',
                        startX: e.clientX,
                        startY: e.clientY,
                        startBox: freeBox,
                      };
                    }}
                    className="absolute border-2 border-[#315EFB] cursor-move"
                  >
                    {/* Rule-of-thirds guides */}
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <div key={idx} className="border border-white/25" />
                      ))}
                    </div>
                    {/* Drag Label */}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-950/75 text-white text-[10px] font-mono pointer-events-none flex items-center gap-1">
                      <Move size={10} /> Free Crop
                    </span>
                    {/* 4 Corner Resize Handles */}
                    {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                      <button
                        key={corner}
                        type="button"
                        aria-label={`Resize ${corner}`}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          dragModeRef.current = {
                            type: corner,
                            startX: e.clientX,
                            startY: e.clientY,
                            startBox: freeBox,
                          };
                        }}
                        className={`w-4 h-4 rounded-full bg-white border-2 border-[#315EFB] shadow-md absolute ${
                          corner === 'nw'
                            ? '-top-2 -left-2 cursor-nwse-resize'
                            : corner === 'ne'
                            ? '-top-2 -right-2 cursor-nesw-resize'
                            : corner === 'sw'
                            ? '-bottom-2 -left-2 cursor-nesw-resize'
                            : '-bottom-2 -right-2 cursor-nwse-resize'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="relative w-full h-full min-h-[340px]"
                style={{
                  transform: `scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`,
                }}
              >
                <Cropper
                  image={imageUrl}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={effectiveAspectRatio}
                  cropShape={isCircleMask ? 'round' : 'rect'}
                  showGrid
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropComplete={handleEasyCropComplete}
                />
              </div>
            )}

            {/* Bottom Zoom/Pos HUD */}
            <div className="px-4 py-2.5 bg-slate-900/95 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 z-10">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-slate-400">Zoom: {zoom.toFixed(2)}x</span>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-28 accent-[#315EFB] cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-200 cursor-pointer"
                >
                  Reset 1x
                </button>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span>Rotation: {rotation}°</span>
                <span>
                  Output: <strong className="text-emerald-400">{outputDims.width} × {outputDims.height} px</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Right Crop Settings & Result Preview */}
          <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-[#E2E8F0] p-4 overflow-y-auto space-y-5 text-left shrink-0">
            {/* Aspect Ratio Presets */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] flex items-center justify-between">
                <span>Aspect Ratio Preset</span>
                <span className="text-indigo-600">{PRESET_CONFIG[selectedPreset]?.shortLabel}</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {presetList.map((preset) => {
                  const active = selectedPreset === preset;
                  const isSuggested = preset === suggested && Boolean(sectionContext);
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSelectedPreset(preset)}
                      className={`px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] border-[#315EFB] text-[#1D4ED8] shadow-2xs'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{PRESET_CONFIG[preset]?.label || preset}</span>
                        {isSuggested && <Sparkles size={11} className="text-indigo-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fine Rotation Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono font-bold text-[#64748B]">
                <span>ROTATION ANGLE</span>
                <span className="text-[#0F172A]">{rotation}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                step="1"
                value={rotation > 180 ? rotation - 360 : rotation}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setRotation(v < 0 ? 360 + v : v);
                }}
                className="w-full accent-[#315EFB] cursor-pointer"
              />
            </div>

            {/* Output Format & Optimization */}
            <div className="space-y-2.5 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#0F172A] uppercase">
                <Sliders size={12} className="text-indigo-600" />
                <span>Format &amp; Quality</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'WebP', val: 'image/webp' as CropOutputFormat },
                  { label: 'JPEG', val: 'image/jpeg' as CropOutputFormat },
                  { label: 'PNG', val: 'image/png' as CropOutputFormat },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setOutputFormat(opt.val)}
                    className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      outputFormat === opt.val
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#475569] border-[#CBD5E1]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {outputFormat !== 'image/png' && (
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#64748B]">
                    <span>Web Quality</span>
                    <span className="font-bold text-[#0F172A]">{Math.round(quality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.65"
                    max="0.98"
                    step="0.01"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-[#315EFB] cursor-pointer"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsCircleMask((c) => !c)}
                className="w-full py-1.5 px-2.5 rounded-lg bg-white border border-[#E2E8F0] text-[11px] font-bold text-[#334155] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isCircleMask ? <Circle size={12} /> : <Square size={12} />}
                <span>{isCircleMask ? 'Circle Avatar Guide' : 'Rectangular Frame Guide'}</span>
              </button>
            </div>

            {/* Side-by-Side Original vs Cropped Result Preview */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] block">
                Result Comparison Preview
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                  <span className="block text-[10px] font-mono font-bold text-[#64748B]">Original</span>
                  <div className="aspect-video rounded-lg bg-white overflow-hidden border border-[#E2E8F0] flex items-center justify-center">
                    <img src={imageUrl} alt="Original" className="max-w-full max-h-full object-contain" />
                  </div>
                  <span className="block text-[10px] font-mono text-[#475569]">
                    {naturalDims.width}×{naturalDims.height}
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-[#EEF2FF]/60 border border-indigo-200 space-y-1">
                  <span className="block text-[10px] font-mono font-bold text-indigo-700">Cropped Output</span>
                  <div className="aspect-video rounded-lg bg-white overflow-hidden border border-indigo-200 flex items-center justify-center">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Cropped result" className="max-w-full max-h-full object-contain" />
                    ) : (
                      <span className="text-[10px] text-[#94A3B8]">Rendering...</span>
                    )}
                  </div>
                  <span className="block text-[10px] font-mono text-indigo-700 font-bold">
                    {outputDims.width}×{outputDims.height} · {(approxBytes / 1024).toFixed(0)}KB
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] shrink-0">
          <div className="text-[11px] text-[#64748B] font-mono">
            Original asset is preserved safely; cropped copy saves as its own versioned record.
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:bg-slate-100 text-xs font-bold text-[#334155] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isRendering || !croppedAreaPixels}
              onClick={handleSaveCropped}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#315EFB] hover:bg-[#2249D4] text-white text-xs font-bold shadow-md shadow-[#315EFB]/25 cursor-pointer disabled:opacity-50"
            >
              <Check size={15} />
              <span>{isRendering ? 'Processing Image...' : 'Save Cropped Image'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveCropModal;
