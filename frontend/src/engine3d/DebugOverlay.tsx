import React, { useEffect, useState } from 'react';
import { Engine3D } from './Engine3D';
import { WebGLDetector } from './WebGLDetector';

interface DebugOverlayProps {
  engine: Engine3D | null;
}

export const DebugOverlay: React.FC<DebugOverlayProps> = ({ engine }) => {
  const [stats, setStats] = useState({
    fps: 60,
    quality: 'HIGH',
    dpr: 1,
    scene: 'GeometricShowcase',
    camX: '0.0',
    camY: '0.0',
    camZ: '0.0',
    scrollProgress: 0,
    webgl: true,
  });

  useEffect(() => {
    if (!engine) return;

    let frameCount = 0;
    let lastFpsTime = performance.now();
    let animId: number;

    const measure = () => {
      frameCount++;
      const now = performance.now();
      if (now - lastFpsTime >= 500) {
        const currentFps = Math.round((frameCount * 1000) / (now - lastFpsTime));
        frameCount = 0;
        lastFpsTime = now;

        const cam = engine.cameraManager?.camera;
        const cfg = engine.performanceManager?.getConfig();
        const activeScene = engine.sceneManager?.getActiveScene();
        const scroll = engine.scrollController?.getState();

        setStats({
          fps: currentFps,
          quality: cfg?.level || 'HIGH',
          dpr: cfg?.dpr || 1,
          scene: activeScene?.name || 'None',
          camX: cam ? cam.position.x.toFixed(1) : '0.0',
          camY: cam ? cam.position.y.toFixed(1) : '0.0',
          camZ: cam ? cam.position.z.toFixed(1) : '0.0',
          scrollProgress: Math.round((scroll?.progress || 0) * 100),
          webgl: WebGLDetector.isSupported(),
        });
      }
      animId = requestAnimationFrame(measure);
    };

    animId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(animId);
  }, [engine]);

  return (
    <div className="fixed bottom-4 right-4 z-50 p-4 rounded-2xl bg-black/85 backdrop-blur-md border border-emerald-500/30 text-emerald-400 font-mono text-[11px] shadow-2xl space-y-1.5 select-none pointer-events-none">
      <div className="flex items-center justify-between gap-6 border-b border-emerald-950 pb-1 mb-2">
        <span className="font-bold text-white tracking-wider">3D ENGINE DEBUG</span>
        <span className="text-emerald-300 font-bold">{stats.fps} FPS</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-zinc-500">Active Scene:</span>
        <span className="text-zinc-200">{stats.scene}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-zinc-500">Quality / DPR:</span>
        <span className="text-zinc-200">
          {stats.quality} ({stats.dpr}x)
        </span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-zinc-500">Camera Pos:</span>
        <span className="text-zinc-200">
          [{stats.camX}, {stats.camY}, {stats.camZ}]
        </span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-zinc-500">Scroll:</span>
        <span className="text-zinc-200">{stats.scrollProgress}%</span>
      </div>
    </div>
  );
};
