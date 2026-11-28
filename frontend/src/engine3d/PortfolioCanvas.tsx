import React, { useEffect, useRef, useState } from 'react';
import { Engine3D } from './Engine3D';
import { WebGLDetector } from './WebGLDetector';
import { StaticVisualFallback } from './StaticVisualFallback';
import { DebugOverlay } from './DebugOverlay';

interface PortfolioCanvasProps {
  initialScene?: string;
  showDebug?: boolean;
  className?: string;
  onEngineReady?: (engine: Engine3D) => void;
}

/**
 * PortfolioCanvas:
 * Unified React component mounting the production-grade 3D engine,
 * managing WebGL fallback, reduced-motion preferences, and debug overlay.
 */
export const PortfolioCanvas: React.FC<PortfolioCanvasProps> = ({
  initialScene = 'GeometricShowcase',
  showDebug = false,
  className = 'w-full h-full absolute inset-0',
  onEngineReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine3D | null>(null);
  const [hasWebGL, setHasWebGL] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // 1. Check reduced motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);

    // 2. Check WebGL
    if (!WebGLDetector.isSupported()) {
      setHasWebGL(false);
      return;
    }

    if (!containerRef.current) return;

    // 3. Initialize Engine3D
    const engineInstance = new Engine3D({
      container: containerRef.current,
      initialScene,
    });

    setEngine(engineInstance);
    onEngineReady?.(engineInstance);

    return () => {
      engineInstance.dispose();
      setEngine(null);
    };
  }, [initialScene, onEngineReady]);

  if (!hasWebGL || prefersReducedMotion) {
    return <StaticVisualFallback />;
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={containerRef} className="w-full h-full" />
      {showDebug && engine && <DebugOverlay engine={engine} />}
    </div>
  );
};
