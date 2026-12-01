import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Crop,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Save,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { documentsService, type DocumentItem } from '../../services/documentsService';

interface ImageEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: DocumentItem;
  onSuccess: (updated: DocumentItem) => void;
}

type AspectPreset = 'free' | '1:1' | '4:3' | '16:9' | '3:2';

interface PresetInfo {
  label: string;
  ratio: number | null;
  description: string;
}

const PRESETS: Record<AspectPreset, PresetInfo> = {
  free: { label: 'Free Aspect', ratio: null, description: 'Custom unconstrained dimensions' },
  '1:1': { label: '1:1 Square', ratio: 1, description: 'Profile photos, avatars, square badges' },
  '4:3': { label: '4:3 Classic', ratio: 4 / 3, description: 'Certificate thumbnails, education transcripts' },
  '16:9': { label: '16:9 Widescreen', ratio: 16 / 9, description: 'Project covers, hero headers, media' },
  '3:2': { label: '3:2 Standard', ratio: 3 / 2, description: 'Achievement citations, awards evidence' },
};

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  isOpen,
  onClose,
  document,
  onSuccess,
}) => {
  const [aspect, setAspect] = useState<AspectPreset>('free');
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(100);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageObjRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setZoom(100);
    setBrightness(100);
    setContrast(100);
    setAspect('free');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = document.file_url;
    img.onload = () => {
      imageObjRef.current = img;
      renderCanvas();
    };
    img.onerror = () => {
      setError('Could not load image file for editing');
    };
  }, [isOpen, document.file_url]);

  useEffect(() => {
    if (imageObjRef.current) {
      renderCanvas();
    }
  }, [rotation, flipH, flipV, zoom, brightness, contrast, aspect]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const img = imageObjRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate crop boundary based on aspect ratio preset
    let srcW = img.naturalWidth || img.width;
    let srcH = img.naturalHeight || img.height;
    let srcX = 0;
    let srcY = 0;

    const ratio = PRESETS[aspect].ratio;
    if (ratio !== null) {
      const currentRatio = srcW / srcH;
      if (currentRatio > ratio) {
        // Image is wider than target ratio
        const newW = srcH * ratio;
        srcX = (srcW - newW) / 2;
        srcW = newW;
      } else {
        // Image is taller than target ratio
        const newH = srcW / ratio;
        srcY = (srcH - newH) / 2;
        srcH = newH;
      }
    }

    // Set canvas dimensions based on rotation
    const isRotatedQuarter = rotation % 180 !== 0;
    const targetW = isRotatedQuarter ? srcH : srcW;
    const targetH = isRotatedQuarter ? srcW : srcH;

    canvas.width = Math.min(targetW, 1600);
    canvas.height = Math.round((canvas.width / targetW) * targetH);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();

    // Filters
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;

    // Move to center for transformations
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.scale(zoom / 100, zoom / 100);

    const drawW = isRotatedQuarter ? canvas.height : canvas.width;
    const drawH = isRotatedQuarter ? canvas.width : canvas.height;

    ctx.drawImage(img, srcX, srcY, srcW, srcH, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  };

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setIsProcessing(true);
      setError(null);

      const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const updated = await documentsService.cropImage(document.id, {
        croppedDataUrl,
        dimensions: { width: canvas.width, height: canvas.height },
        cropPreset: aspect,
      });

      onSuccess(updated);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save cropped image');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestoreOriginal = async () => {
    if (!document.original_file_url) return;
    try {
      setIsProcessing(true);
      setError(null);
      const updated = await documentsService.restoreOriginalImage(document.id);
      onSuccess(updated);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to restore original image');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isProcessing) onClose();
      }}
    >
      <div className="flex flex-col bg-white border border-[#CBD5E1] rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Crop size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Image Studio &amp; Preset Cropper</h3>
              <p className="text-xs text-[#64748B]">Non-destructive editing. Original asset is permanently preserved.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image editor"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="px-5 py-2.5 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
          <div className="w-full lg:w-72 bg-[#F8FAFC] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] p-4 space-y-4 overflow-y-auto shrink-0">
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-2 flex items-center gap-1.5">
                <Sparkles size={13} className="text-indigo-600" />
                <span>Aspect Presets</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(PRESETS) as AspectPreset[]).map((key) => {
                  const p = PRESETS[key];
                  const isSelected = aspect === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAspect(key)}
                      className={`text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:text-[#0F172A]'
                      }`}
                      title={p.description}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#64748B] mt-1.5">{PRESETS[aspect].description}</p>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-2">Transform &amp; Orientation</label>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9] transition text-xs font-semibold cursor-pointer"
                >
                  <RotateCw size={15} className="mb-1 text-indigo-600" />
                  <span>Rotate</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((f) => !f)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border transition text-xs font-semibold cursor-pointer ${
                    flipH
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                      : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <FlipHorizontal size={15} className="mb-1 text-indigo-600" />
                  <span>Flip X</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((f) => !f)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border transition text-xs font-semibold cursor-pointer ${
                    flipV
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                      : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <FlipVertical size={15} className="mb-1 text-indigo-600" />
                  <span>Flip Y</span>
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
              <div>
                <div className="flex justify-between text-xs text-[#475569] mb-1">
                  <span>Zoom Scale</span>
                  <span className="font-mono font-bold text-[#0F172A]">{zoom}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="200"
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-[#475569] mb-1">
                  <span>Brightness</span>
                  <span className="font-mono font-bold text-[#0F172A]">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-[#475569] mb-1">
                  <span>Contrast</span>
                  <span className="font-mono font-bold text-[#0F172A]">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            {document.original_file_url && document.original_file_url !== document.file_url && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleRestoreOriginal}
                  disabled={isProcessing}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-[#F1F5F9] text-[#334155] text-xs font-semibold rounded-xl transition border border-[#CBD5E1] cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Restore Original File</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 bg-[#F1F5F9] p-4 sm:p-6 flex items-center justify-center overflow-auto min-h-[300px]">
            <div className="relative border border-[#CBD5E1] rounded-xl overflow-hidden shadow-lg bg-white flex items-center justify-center max-w-full max-h-full">
              <canvas ref={canvasRef} className="max-w-full max-h-[60vh] object-contain block" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <p className="text-xs text-[#64748B]">
            Rotation: <span className="text-[#0F172A] font-mono font-bold">{rotation}°</span> | Preset:{' '}
            <span className="text-indigo-600 font-mono font-bold">{aspect}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isProcessing}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs disabled:opacity-50 cursor-pointer"
            >
              <Save size={14} />
              <span>{isProcessing ? 'Saving Version...' : 'Save As Active Version'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditorModal;
