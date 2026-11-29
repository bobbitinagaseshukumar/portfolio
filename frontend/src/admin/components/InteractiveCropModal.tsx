import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Crop,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  ZoomIn,
  ZoomOut,
  RotateCcw as ResetIcon,
  Check,
  Circle,
  Square,
  Sparkles,
  Info,
} from 'lucide-react';

export type AspectRatioPreset =
  | '1:1'
  | '16:9'
  | '4:3'
  | '3:2'
  | 'a4-portrait'
  | 'a4-landscape'
  | 'free';

export interface CropResult {
  dataUrl: string;
  width: number;
  height: number;
  aspectRatio: string;
  sizeBytes: number;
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
  { label: string; ratio: number | null; description: string; iconLabel: string }
> = {
  '1:1': {
    label: '1:1 Square',
    ratio: 1,
    description: 'Profile photos, avatars, and square badges',
    iconLabel: '1:1',
  },
  '16:9': {
    label: '16:9 Widescreen',
    ratio: 16 / 9,
    description: 'Hero banners, project covers, and video previews',
    iconLabel: '16:9',
  },
  '4:3': {
    label: '4:3 Standard',
    ratio: 4 / 3,
    description: 'Education credentials, institution photos, experience',
    iconLabel: '4:3',
  },
  '3:2': {
    label: '3:2 Classic',
    ratio: 3 / 2,
    description: 'Project thumbnails, award photos, and gallery images',
    iconLabel: '3:2',
  },
  'a4-portrait': {
    label: 'A4 Portrait',
    ratio: 1 / 1.414,
    description: 'Official academic certificates and vertical credentials',
    iconLabel: 'A4 Vert',
  },
  'a4-landscape': {
    label: 'A4 Landscape',
    ratio: 1.414 / 1,
    description: 'Horizontal certificates and diplomas',
    iconLabel: 'A4 Horiz',
  },
  free: {
    label: 'Free Aspect',
    ratio: null,
    description: 'Custom unconstrained dimensions',
    iconLabel: 'Free',
  },
};

export const InteractiveCropModal: React.FC<InteractiveCropModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  initialPreset = 'free',
  allowPresets = ['1:1', '16:9', '4:3', '3:2', 'a4-portrait', 'a4-landscape', 'free'],
  showCircularMask = false,
  title = 'Image Crop & Precision Framing Studio',
  sectionContext,
  onCropComplete,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<AspectRatioPreset>(initialPreset);
  const [isCircleMask, setIsCircleMask] = useState<boolean>(showCircularMask);
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [activeTab, setActiveTab] = useState<'crop' | 'preview'>('crop');
  const [outputDimensions, setOutputDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [approxSizeBytes, setApproxSizeBytes] = useState<number>(0);
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');

  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Initialize and load image
  useEffect(() => {
    if (!isOpen || !imageUrl) return;

    setLoadError(null);
    setImageLoaded(false);
    setSelectedPreset(initialPreset);
    setIsCircleMask(showCircularMask);
    setZoom(100);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setPanOffset({ x: 0, y: 0 });
    setActiveTab('crop');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;

    img.onload = () => {
      setImageObj(img);
      setImageLoaded(true);
      setOutputDimensions({ width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
    };

    img.onerror = () => {
      setLoadError('Failed to load image for cropping.');
    };
  }, [isOpen, imageUrl, initialPreset, showCircularMask]);

  // Redraw canvas on transformations
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageObj || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const naturalW = imageObj.naturalWidth || imageObj.width;
    const naturalH = imageObj.naturalHeight || imageObj.height;

    // Calculate crop box aspect ratio
    const targetRatio = PRESET_CONFIG[selectedPreset].ratio;
    let cropBoxW = naturalW;
    let cropBoxH = naturalH;

    if (targetRatio) {
      if (naturalW / naturalH > targetRatio) {
        cropBoxW = naturalH * targetRatio;
        cropBoxH = naturalH;
      } else {
        cropBoxW = naturalW;
        cropBoxH = naturalW / targetRatio;
      }
    }

    // Set canvas dimensions to crop box for high-resolution output
    canvas.width = Math.round(cropBoxW);
    canvas.height = Math.round(cropBoxH);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();

    // Center of canvas
    ctx.translate(canvas.width / 2, canvas.height / 2);

    // Apply rotation
    ctx.rotate((rotation * Math.PI) / 180);

    // Apply flip
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

    // Apply zoom & pan offset
    const scale = zoom / 100;
    ctx.scale(scale, scale);
    ctx.translate(panOffset.x, panOffset.y);

    // Draw image centered
    ctx.drawImage(imageObj, -naturalW / 2, -naturalH / 2, naturalW, naturalH);

    ctx.restore();

    // Generate preview data URL & size estimate
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setPreviewDataUrl(dataUrl);
    setOutputDimensions({ width: canvas.width, height: canvas.height });
    setApproxSizeBytes(Math.round((dataUrl.length * 3) / 4));
  }, [imageObj, imageLoaded, selectedPreset, zoom, rotation, flipH, flipV, panOffset]);

  useEffect(() => {
    if (imageLoaded) {
      redrawCanvas();
    }
  }, [imageLoaded, redrawCanvas]);

  // Pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch pan handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - panOffset.x,
        y: e.touches[0].clientY - panOffset.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    setPanOffset({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Quick Action Helpers
  const handleRotateCW = () => setRotation((prev) => (prev + 90) % 360);
  const handleRotateCCW = () => setRotation((prev) => (prev - 90 + 360) % 360);
  const handleFlipH = () => setFlipH((prev) => !prev);
  const handleFlipV = () => setFlipV((prev) => !prev);
  const handleReset = () => {
    setZoom(100);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setPanOffset({ x: 0, y: 0 });
    setSelectedPreset(initialPreset);
  };

  const handleApplyCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const size = Math.round((dataUrl.length * 3) / 4);

    onCropComplete({
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      aspectRatio: selectedPreset,
      sizeBytes: size,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl w-full max-w-5xl flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shadow-xs">
              <Crop size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-gray-900 tracking-tight">{title}</h3>
                {sectionContext && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {sectionContext}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Precision crop, aspect ratio presets, pan, zoom, and text clarity preservation.
              </p>
            </div>
          </div>

          {/* Tab Switcher: Editor vs Final Preview */}
          <div className="flex items-center gap-1 p-1 bg-gray-100 border border-gray-200 rounded-xl">
            <button
              onClick={() => setActiveTab('crop')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'crop'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Crop Canvas
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'preview'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Side-by-Side Review
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Studio Center Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loadError ? (
            <div className="p-8 text-center bg-red-50 rounded-2xl border border-red-200 text-red-700 text-sm">
              <Info className="w-8 h-8 mx-auto mb-2 text-red-500" />
              <span>{loadError}</span>
            </div>
          ) : activeTab === 'crop' ? (
            <div className="space-y-6">
              
              {/* Aspect Ratio Presets Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Sparkles size={13} className="text-indigo-600" />
                    <span>Section Aspect Ratio Presets</span>
                  </label>
                  <span className="text-[11px] text-gray-500">
                    Active: <strong className="text-indigo-600">{PRESET_CONFIG[selectedPreset].label}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {allowPresets.map((presetKey) => {
                    const preset = PRESET_CONFIG[presetKey];
                    const isSelected = selectedPreset === presetKey;
                    return (
                      <button
                        key={presetKey}
                        onClick={() => setSelectedPreset(presetKey)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/15'
                            : 'bg-white border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <span className={`block text-xs font-bold ${isSelected ? 'text-indigo-900' : 'text-gray-800'}`}>
                          {preset.iconLabel}
                        </span>
                        <span className="block text-[10px] text-gray-400 mt-0.5 truncate">
                          {preset.label.split(' ')[1] || preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Interactive Canvas Stage */}
              <div
                ref={containerRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className="relative h-[340px] sm:h-[420px] rounded-2xl bg-gray-950 border border-gray-800 overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
              >
                {/* Background Grid Pattern */}
                <div
                  className="absolute inset-0 opacity-15 pointer-events-none"
                  style={{
                    backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
                    backgroundSize: '16px 16px',
                  }}
                />

                {/* Visible Canvas Rendering Result */}
                <canvas
                  ref={canvasRef}
                  className={`max-w-full max-h-full object-contain transition-transform shadow-2xl ${
                    isCircleMask ? 'rounded-full' : 'rounded-lg'
                  }`}
                  style={{
                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.65)',
                  }}
                />

                {/* Circular Mask Guide Toggle for Profile Photos */}
                {selectedPreset === '1:1' && (
                  <div className="absolute top-4 right-4 z-10">
                    <button
                      onClick={() => setIsCircleMask(!isCircleMask)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold backdrop-blur-md border transition-all ${
                        isCircleMask
                          ? 'bg-indigo-600 text-white border-indigo-400'
                          : 'bg-black/60 text-gray-300 border-white/20 hover:text-white'
                      }`}
                    >
                      {isCircleMask ? <Circle size={13} /> : <Square size={13} />}
                      <span>{isCircleMask ? 'Circle Avatar View' : 'Square View'}</span>
                    </button>
                  </div>
                )}

                {/* Pan Instruction Helper Badge */}
                <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono bg-black/60 backdrop-blur-md text-white/80 border border-white/10 flex items-center gap-1.5">
                    <span>Drag to pan image</span>
                    <span>•</span>
                    <span>Zoom slider below</span>
                  </span>
                </div>
              </div>

              {/* Transformation Controls Strip */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                
                {/* Zoom Controls */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                      <ZoomIn size={14} className="text-indigo-600" />
                      <span>Zoom Scale</span>
                    </label>
                    <span className="text-xs font-mono font-bold text-gray-900">{zoom}%</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setZoom((prev) => Math.max(50, prev - 10))}
                      className="p-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:text-gray-900"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <input
                      type="range"
                      min="50"
                      max="250"
                      step="5"
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="flex-1 accent-indigo-600 cursor-pointer"
                    />
                    <button
                      onClick={() => setZoom((prev) => Math.min(250, prev + 10))}
                      className="p-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:text-gray-900"
                    >
                      <ZoomIn size={14} />
                    </button>
                  </div>
                </div>

                {/* Orientation & Quick Buttons */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Orientation & Transforms</label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRotateCCW}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-xs font-semibold text-gray-700 flex items-center justify-center gap-1.5 transition-colors"
                      title="Rotate 90° Counter-Clockwise"
                    >
                      <RotateCcw size={13} />
                      <span>-90°</span>
                    </button>
                    <button
                      onClick={handleRotateCW}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-xs font-semibold text-gray-700 flex items-center justify-center gap-1.5 transition-colors"
                      title="Rotate 90° Clockwise"
                    >
                      <RotateCw size={13} />
                      <span>+90°</span>
                    </button>
                    <button
                      onClick={handleFlipH}
                      className={`p-1.5 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        flipH ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-gray-200 text-gray-700'
                      }`}
                      title="Flip Horizontal"
                    >
                      <FlipHorizontal size={13} />
                    </button>
                    <button
                      onClick={handleFlipV}
                      className={`p-1.5 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        flipV ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-gray-200 text-gray-700'
                      }`}
                      title="Flip Vertical"
                    >
                      <FlipVertical size={13} />
                    </button>
                    <button
                      onClick={handleReset}
                      className="p-1.5 px-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-xs font-semibold text-gray-700 flex items-center justify-center gap-1 transition-colors"
                      title="Reset Transformations"
                    >
                      <ResetIcon size={13} />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            /* Side-by-Side Review Tab */
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                
                {/* Original Source */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-700 font-mono">1. Original Source Image</span>
                    <span className="text-[11px] text-gray-400 font-mono">Preserved</span>
                  </div>
                  <div className="h-64 rounded-2xl border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center p-2">
                    <img src={imageUrl} alt="Original" className="max-w-full max-h-full object-contain rounded-lg" />
                  </div>
                </div>

                {/* Final Cropped Result */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-700 font-mono">2. Cropped Production Output</span>
                    <span className="text-[11px] font-mono text-emerald-600 font-bold">Active Crop</span>
                  </div>
                  <div className="h-64 rounded-2xl border border-indigo-200 bg-indigo-50/30 overflow-hidden flex items-center justify-center p-2">
                    {previewDataUrl && (
                      <img
                        src={previewDataUrl}
                        alt="Cropped Preview"
                        className={`max-w-full max-h-full object-contain shadow-md ${
                          isCircleMask ? 'rounded-full' : 'rounded-lg'
                        }`}
                      />
                    )}
                  </div>
                </div>

              </div>

              {/* Metadata Readout Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-center">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">Aspect Ratio</span>
                  <span className="block text-sm font-black text-gray-900 mt-0.5">{PRESET_CONFIG[selectedPreset].label}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-center">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">Output Resolution</span>
                  <span className="block text-sm font-black text-gray-900 mt-0.5 font-mono">
                    {outputDimensions.width} × {outputDimensions.height} px
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-center">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">Processed Size</span>
                  <span className="block text-sm font-black text-emerald-600 mt-0.5 font-mono">
                    ~{Math.round(approxSizeBytes / 1024)} KB
                  </span>
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Bottom Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-gray-500 font-mono">
            <span>Dimensions: {outputDimensions.width} × {outputDimensions.height} px</span>
            <span>•</span>
            <span>Est. Size: ~{Math.round(approxSizeBytes / 1024)} KB</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyCrop}
              className="flex items-center gap-2 px-5 py-2 text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm shadow-indigo-600/25 transition-all cursor-pointer"
            >
              <Check size={14} />
              <span>Confirm &amp; Apply Crop</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InteractiveCropModal;
