import React, { useEffect, useRef, useState } from 'react';
import { Engine3D } from './Engine3D';
import type { QualityLevel } from './types';
import type { LightingPreset } from './LightingSystem';
import type { ParticleType } from './environment/EnvironmentParticles';
import { ENVIRONMENT_PRESETS } from './environment/EnvironmentConfig';
import { DebugOverlay } from './DebugOverlay';
import { StaticVisualFallback } from './StaticVisualFallback';
import { Play, Camera, Sun, Cpu, Eye, ArrowLeft, Globe, Sparkles } from 'lucide-react';

interface EngineTestPageProps {
  onBackToPortfolio: () => void;
}

export const EngineTestPage: React.FC<EngineTestPageProps> = ({ onBackToPortfolio }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine3D | null>(null);

  const [activeScene, setActiveScene] = useState<string>('GeometricShowcase');
  const [activeQuality, setActiveQuality] = useState<QualityLevel>('HIGH');
  const [activeLighting, setActiveLighting] = useState<LightingPreset>('studio');
  const [activeEnv, setActiveEnv] = useState<string>('DeepCosmic');
  const [activeParticles, setActiveParticles] = useState<ParticleType>('cosmicDrift');
  const [vignetteEnabled, setVignetteEnabled] = useState(true);
  const [simulateFallback, setSimulateFallback] = useState(false);

  useEffect(() => {
    if (!containerRef.current || simulateFallback) return;

    const instance = new Engine3D({
      container: containerRef.current,
      initialScene: activeScene,
      debug: true,
    });

    setEngine(instance);

    return () => {
      instance.dispose();
      setEngine(null);
    };
  }, [simulateFallback]);

  const handleSceneChange = (name: string) => {
    setActiveScene(name);
    engine?.sceneManager?.activate(name);
  };

  const handleQualityChange = (level: QualityLevel) => {
    setActiveQuality(level);
    engine?.performanceManager?.setQuality(level);
  };

  const handleLightingChange = (preset: LightingPreset) => {
    setActiveLighting(preset);
    engine?.lightingSystem?.setPreset(preset);
  };

  const handleEnvChange = (envKey: string) => {
    setActiveEnv(envKey);
    engine?.environmentManager?.switchEnvironment(envKey, 1.0);
    const preset = ENVIRONMENT_PRESETS[envKey];
    if (preset) {
      setActiveLighting(preset.lightingPreset);
      setActiveParticles(preset.particlePreset);
      engine?.environmentParticles?.setPreset(preset.particlePreset);
    }
  };

  const handleParticleChange = (type: ParticleType) => {
    setActiveParticles(type);
    engine?.environmentParticles?.setPreset(type);
  };

  const handleCameraPreset = (presetName: string) => {
    engine?.cameraManager?.transitionToPreset(presetName, 1.0);
  };

  const handleVignetteToggle = (enabled: boolean) => {
    setVignetteEnabled(enabled);
    engine?.postProcessing?.setVignetteEnabled(enabled);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#040705] text-zinc-100 select-none">
      {/* 3D Canvas / Fallback Area */}
      {simulateFallback ? (
        <StaticVisualFallback />
      ) : (
        <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      )}

      {/* Floating Header */}
      <div className="absolute top-6 left-6 z-40 flex items-center gap-4">
        <button
          onClick={onBackToPortfolio}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950/80 hover:bg-zinc-900 border border-emerald-950 text-zinc-300 hover:text-emerald-400 text-xs font-mono transition-all backdrop-blur-md cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Return to Portfolio</span>
        </button>

        <div className="px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono backdrop-blur-md flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>3D Environment & Engine Test Mode</span>
        </div>
      </div>

      {/* Control Dashboard Panel */}
      <div className="absolute top-20 left-6 z-40 w-84 max-h-[calc(100vh-110px)] overflow-y-auto p-5 rounded-2xl bg-black/85 backdrop-blur-md border border-emerald-950/90 text-xs space-y-4 shadow-2xl">
        {/* Environment Presets */}
        <div>
          <label className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
            <Globe size={13} />
            <span>Environment Presets</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {Object.keys(ENVIRONMENT_PRESETS).map((key) => (
              <button
                key={key}
                onClick={() => handleEnvChange(key)}
                className={`py-1.5 px-2 rounded-lg text-left font-mono truncate transition-all ${
                  activeEnv === key
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold'
                    : 'bg-zinc-900/60 text-zinc-400 hover:text-white'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* Scenes */}
        <div>
          <label className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
            <Play size={13} />
            <span>Scene Switcher</span>
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {['GeometricShowcase', 'ParticleField', 'LightingStudio', 'PortfolioChapters'].map((sc) => (
              <button
                key={sc}
                onClick={() => handleSceneChange(sc)}
                className={`w-full py-1.5 px-3 rounded-lg text-left font-mono transition-all ${
                  activeScene === sc
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                    : 'bg-zinc-900/60 text-zinc-400 hover:text-white'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        {/* Particles Preset */}
        <div>
          <label className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
            <Sparkles size={13} />
            <span>Atmospheric Particles</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['cosmicDrift', 'starlight', 'energySparks', 'none'] as ParticleType[]).map((pt) => (
              <button
                key={pt}
                onClick={() => handleParticleChange(pt)}
                className={`py-1.5 px-2 rounded-lg text-center font-mono capitalize transition-all ${
                  activeParticles === pt
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                {pt}
              </button>
            ))}
          </div>
        </div>

        {/* Quality Tiers */}
        <div>
          <label className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
            <Cpu size={13} />
            <span>Performance Quality</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['LOW', 'MEDIUM', 'HIGH'] as QualityLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => handleQualityChange(lvl)}
                className={`py-1.5 rounded-lg text-center font-mono transition-all ${
                  activeQuality === lvl
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Lighting Presets */}
        <div>
          <label className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
            <Sun size={13} />
            <span>Lighting Presets</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['studio', 'dramaticCinematic', 'minimalAmbient', 'neonEmerald'] as LightingPreset[]).map(
              (p) => (
                <button
                  key={p}
                  onClick={() => handleLightingChange(p)}
                  className={`py-1.5 px-2 rounded-lg text-center font-mono capitalize transition-all ${
                    activeLighting === p
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              )
            )}
          </div>
        </div>

        {/* Camera Presets */}
        <div>
          <label className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
            <Camera size={13} />
            <span>Camera Presets</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {['overview', 'closeUp', 'cinematicLow', 'heroAngle'].map((cp) => (
              <button
                key={cp}
                onClick={() => handleCameraPreset(cp)}
                className="py-1.5 px-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-emerald-400 font-mono transition-colors"
              >
                {cp}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="pt-2 border-t border-zinc-900 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Post Vignette</span>
            <input
              type="checkbox"
              checked={vignetteEnabled}
              onChange={(e) => handleVignetteToggle(e.target.checked)}
              className="w-4 h-4 accent-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Eye size={13} />
              <span>Simulate Fallback</span>
            </span>
            <input
              type="checkbox"
              checked={simulateFallback}
              onChange={(e) => setSimulateFallback(e.target.checked)}
              className="w-4 h-4 accent-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Real-time Diagnostics HUD */}
      {!simulateFallback && <DebugOverlay engine={engine} />}
    </div>
  );
};
