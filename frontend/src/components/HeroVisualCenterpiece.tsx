import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, Code2, Cpu, Database } from 'lucide-react';

interface HeroVisualCenterpieceProps {
  cgpa?: string | number;
  graduationYear?: string | number;
  name?: string;
}

export const HeroVisualCenterpiece: React.FC<HeroVisualCenterpieceProps> = ({
  cgpa = '9.2',
  graduationYear = '2029',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setHasWebGL(false);
      return;
    }

    // Three.js scene setup
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setHasWebGL(false);
      return;
    }

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 460;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    // Root rotation group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Central Core: Multifaceted Icosahedron with rich gradient/metallic material
    const coreGeo = new THREE.IcosahedronGeometry(1.6, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x315efb,
      emissive: 0x1e1b4b,
      emissiveIntensity: 0.4,
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      wireframe: false,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // 2. Wireframe Holographic Cage
    const cageGeo = new THREE.IcosahedronGeometry(1.9, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    rootGroup.add(cageMesh);

    // 3. Dual Torus Orbit Rings
    const ringGeo1 = new THREE.TorusGeometry(2.5, 0.03, 16, 100);
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 3;
    ring1.rotation.y = Math.PI / 6;
    rootGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.8, 0.02, 16, 100);
    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.6,
      roughness: 0.3,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 4;
    ring2.rotation.y = Math.PI / 4;
    rootGroup.add(ring2);

    // 4. Floating Satellites (Colored geometric crystals)
    const satellites: THREE.Mesh[] = [];
    const satColors = [0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6];
    for (let i = 0; i < 5; i++) {
      const satGeo = new THREE.OctahedronGeometry(0.22, 0);
      const satMat = new THREE.MeshStandardMaterial({
        color: satColors[i],
        emissive: satColors[i],
        emissiveIntensity: 0.6,
        metalness: 0.8,
        roughness: 0.2,
      });
      const sat = new THREE.Mesh(satGeo, satMat);
      satellites.push(sat);
      rootGroup.add(sat);
    }

    // 5. Surrounding Floating Particle Field
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 9;
      positions[i + 1] = (Math.random() - 0.5) * 9;
      positions[i + 2] = (Math.random() - 0.5) * 6;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x6366f1,
      size: 0.06,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particlePoints);

    // 6. Dynamic Colored Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const blueLight = new THREE.PointLight(0x315efb, 8, 12);
    blueLight.position.set(4, 3, 4);
    scene.add(blueLight);

    const violetLight = new THREE.PointLight(0xa855f7, 6, 12);
    violetLight.position.set(-4, -2, 3);
    scene.add(violetLight);

    const cyanLight = new THREE.PointLight(0x06b6d4, 5, 10);
    cyanLight.position.set(0, 4, -2);
    scene.add(cyanLight);

    // Interactive mouse tracking
    let targetRotX = 0;
    let targetRotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetRotY = x * 0.45;
      targetRotX = -y * 0.45;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Handle container resize
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth interpolation to mouse target
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.05 + delta * 0.2;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.05 + delta * 0.1;

      // Internal rotations
      coreMesh.rotation.y += delta * 0.35;
      coreMesh.rotation.x += delta * 0.2;
      cageMesh.rotation.y -= delta * 0.25;
      cageMesh.rotation.z += delta * 0.15;

      ring1.rotation.z += delta * 0.4;
      ring2.rotation.z -= delta * 0.35;

      // Satellites orbiting
      satellites.forEach((sat, idx) => {
        const angle = elapsed * 0.7 + (idx * Math.PI * 2) / satellites.length;
        const radius = 2.4 + Math.sin(elapsed * 1.5 + idx) * 0.25;
        sat.position.x = Math.cos(angle) * radius;
        sat.position.y = Math.sin(angle * 0.7) * 1.2;
        sat.position.z = Math.sin(angle) * radius;
        sat.rotation.x += delta * 1.5;
        sat.rotation.y += delta * 2;
      });

      // Floating particles slow spin
      particlePoints.rotation.y += delta * 0.04;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, []);

  return (
    <div className="relative w-full max-w-[520px] aspect-square flex items-center justify-center select-none">
      {/* Radiant Background Ambient Glows */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#315EFB]/15 via-[#A855F7]/12 to-[#06B6D4]/15 blur-3xl -z-10 pointer-events-none transform scale-95" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/80 blur-2xl -z-10" />

      {/* 3D Canvas Mount */}
      <div
        ref={mountRef}
        className="w-full h-full relative z-10 flex items-center justify-center cursor-grab active:cursor-grabbing"
      >
        {!hasWebGL && (
          <div className="w-56 h-56 rounded-3xl bg-gradient-to-tr from-[#315EFB] via-[#7C3AED] to-[#06B6D4] p-1 shadow-2xl animate-pulse">
            <div className="w-full h-full rounded-[22px] bg-white flex flex-col items-center justify-center p-6 text-center">
              <Sparkles className="w-12 h-12 text-[#315EFB] mb-2 animate-bounce" />
              <span className="text-sm font-bold text-[#111111]">Interactive 3D Engine</span>
              <span className="text-xs text-[#8A8A8A]">Full-Stack &amp; AI Core</span>
            </div>
          </div>
        )}
      </div>

      {/* Floating Interactive Badge 1: Top Right Tech Stack Badge */}
      <div
        className="absolute top-4 right-2 sm:right-4 z-20 transition-transform duration-300 pointer-events-auto"
        style={{
          transform: `translate3d(${mousePos.x * -14}px, ${mousePos.y * -14}px, 0)`,
        }}
      >
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-[#BFDBFE] shadow-lg shadow-[#315EFB]/10 hover:border-[#315EFB] hover:shadow-xl hover:shadow-[#315EFB]/20 transition-all group">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-[#315EFB] to-[#06B6D4] flex items-center justify-center text-white shadow-xs">
            <Code2 size={15} />
          </div>
          <div className="text-left">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#315EFB] font-bold">
              Full-Stack
            </span>
            <span className="block text-xs font-bold text-[#111111]">
              React · Node · Python
            </span>
          </div>
        </div>
      </div>

      {/* Floating Interactive Badge 2: Bottom Left Academic Badge */}
      <div
        className="absolute bottom-6 left-0 sm:left-2 z-20 transition-transform duration-300 pointer-events-auto"
        style={{
          transform: `translate3d(${mousePos.x * 16}px, ${mousePos.y * 16}px, 0)`,
        }}
      >
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E9D5FF] shadow-lg shadow-[#A855F7]/10 hover:border-[#A855F7] hover:shadow-xl hover:shadow-[#A855F7]/20 transition-all">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#8B5CF6] to-[#EC4899] flex items-center justify-center text-white shadow-xs">
            <Sparkles size={16} />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-[#111111] font-mono">
                {cgpa} CGPA
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <span className="text-[11px] text-[#6B7280] font-medium">
              B.Tech CSM · Class of {graduationYear}
            </span>
          </div>
        </div>
      </div>

      {/* Floating Interactive Badge 3: Bottom Right AI / ML Core */}
      <div
        className="absolute bottom-8 right-2 sm:right-6 z-20 transition-transform duration-300 pointer-events-auto hidden sm:block"
        style={{
          transform: `translate3d(${mousePos.x * -10}px, ${mousePos.y * -10}px, 0)`,
        }}
      >
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-[#A7F3D0] shadow-lg shadow-emerald-500/10 hover:border-emerald-500 transition-all">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-xs">
            <Cpu size={14} />
          </div>
          <div className="text-left">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-emerald-600 font-bold">
              Applied AI
            </span>
            <span className="block text-xs font-bold text-[#111111]">
              PyTorch &amp; Algorithms
            </span>
          </div>
        </div>
      </div>

      {/* Floating Interactive Badge 4: Top Left DB & Cloud Badge */}
      <div
        className="absolute top-10 left-2 sm:left-4 z-20 transition-transform duration-300 pointer-events-auto hidden sm:block"
        style={{
          transform: `translate3d(${mousePos.x * 12}px, ${mousePos.y * 12}px, 0)`,
        }}
      >
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-md border border-[#FDE68A] shadow-md shadow-amber-500/10 hover:border-amber-400 transition-all">
          <Database size={13} className="text-amber-500" />
          <span className="text-[11px] font-mono font-bold text-[#111111]">PostgreSQL &amp; Cloud</span>
        </div>
      </div>
    </div>
  );
};
