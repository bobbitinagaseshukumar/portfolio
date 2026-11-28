import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, FastForward, RotateCcw } from 'lucide-react';
import { CinematicScene } from './CinematicScene';

interface HulkCinematicProps {
  onIntroComplete: () => void;
  replayTrigger?: number;
}

export const HulkCinematic: React.FC<HulkCinematicProps> = ({
  onIntroComplete,
  replayTrigger = 0,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<CinematicScene | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phaseName, setPhaseName] = useState('Initiating 3D Environment...');
  const [hasFlashed, setHasFlashed] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new CinematicScene(containerRef.current, {
      onProgress: (p, phase) => {
        setProgress(Math.round(p * 100));
        setPhaseName(phase);
      },
      onComplete: () => {
        onIntroComplete();
      },
      onFlash: (active) => {
        setHasFlashed(active);
      },
    });

    sceneRef.current = scene;

    return () => {
      scene.destroy();
      sceneRef.current = null;
    };
  }, []);

  // Handle replay trigger from outside (e.g. navbar replay button)
  useEffect(() => {
    if (replayTrigger > 0 && sceneRef.current) {
      sceneRef.current.replay();
    }
  }, [replayTrigger]);

  const toggleMute = () => {
    if (sceneRef.current) {
      const next = !isMuted;
      sceneRef.current.audio.setMuted(next);
      setIsMuted(next);
    }
  };

  const handleSkip = () => {
    if (sceneRef.current) {
      sceneRef.current.skip();
    }
    onIntroComplete();
  };

  const handleReplay = () => {
    if (sceneRef.current) {
      sceneRef.current.replay();
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black select-none">
      {/* 3D Canvas Container */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Screen Gamma Flash on Ground Impact */}
      <div
        className={`pointer-events-none absolute inset-0 z-40 transition-opacity duration-150 ${
          hasFlashed ? 'bg-emerald-400 opacity-90' : 'opacity-0'
        }`}
      />

      {/* Cinematic Vignette Overlay */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.85)_100%)]" />

      {/* Top Controls Overlay */}
      <div className="absolute top-6 right-6 z-30 flex items-center gap-3">
        {/* Audio Mute/Unmute */}
        <button
          onClick={toggleMute}
          className="flex items-center justify-center p-3 rounded-full bg-black/60 backdrop-blur-md border border-emerald-500/30 text-emerald-400 hover:text-emerald-300 hover:border-emerald-400 transition-all shadow-lg hover:scale-105"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        {/* Replay Button */}
        <button
          onClick={handleReplay}
          className="flex items-center justify-center p-3 rounded-full bg-black/60 backdrop-blur-md border border-emerald-500/30 text-emerald-400 hover:text-emerald-300 hover:border-emerald-400 transition-all shadow-lg hover:scale-105"
          title="Replay Intro"
          aria-label="Replay Intro"
        >
          <RotateCcw size={18} />
        </button>

        {/* Skip Intro Button */}
        <button
          onClick={handleSkip}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600/80 hover:bg-emerald-500 text-white font-medium text-sm backdrop-blur-md border border-emerald-400/50 shadow-lg hover:scale-105 transition-all glow-green cursor-pointer"
        >
          <span>Skip Cinematic</span>
          <FastForward size={16} />
        </button>
      </div>

      {/* Bottom Timeline Status Bar */}
      <div className="absolute bottom-6 left-8 right-8 z-30 flex flex-col gap-2 max-w-md pointer-events-none">
        <div className="flex items-center justify-between text-xs tracking-wider uppercase font-mono">
          <span className="text-emerald-400 font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            {phaseName}
          </span>
          <span className="text-emerald-300/80">{progress}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-zinc-900/80 border border-emerald-950 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-600 via-green-400 to-emerald-300 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
