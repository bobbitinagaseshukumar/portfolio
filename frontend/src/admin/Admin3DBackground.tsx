import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Admin3DBackgroundProps {
  theme?: 'emerald' | 'cyan' | 'violet';
}

/**
 * Admin3DBackground:
 * High-performance 3D cybernetic scene for the Admin CMS Portal.
 * Features rotating holographic polyhedra, interactive grid, and floating particles.
 */
export const Admin3DBackground: React.FC<Admin3DBackgroundProps> = ({ theme = 'emerald' }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 18);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Theme color mapping
    const themeColors = {
      emerald: { primary: 0x10b981, secondary: 0x059669, wire: 0x34d399, particle: 0x6ee7b7 },
      cyan: { primary: 0x06b6d4, secondary: 0x0891b2, wire: 0x22d3ee, particle: 0x67e8f9 },
      violet: { primary: 0x8b5cf6, secondary: 0x7c3aed, wire: 0xa78bfa, particle: 0xc4b5fd },
    };
    const colors = themeColors[theme] || themeColors.emerald;

    // 1. Central Holographic Polyhedron (Icosahedron)
    const polyGeo = new THREE.IcosahedronGeometry(4.5, 1);
    const wireGeo = new THREE.WireframeGeometry(polyGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: colors.wire,
      transparent: true,
      opacity: 0.35,
    });
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    wireMesh.position.set(4, 0, -2);
    scene.add(wireMesh);

    // Inner Core Octahedron
    const coreGeo = new THREE.OctahedronGeometry(2.2, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: colors.primary,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.set(4, 0, -2);
    scene.add(coreMesh);

    // 2. Cybernetic Grid Floor
    const grid = new THREE.GridHelper(30, 24, colors.primary, 0x1f2937);
    grid.position.set(0, -6, -4);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.25;
    scene.add(grid);

    // 3. Floating Data Particles
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 30;
      particlePositions[i + 1] = (Math.random() - 0.5) * 20;
      particlePositions[i + 2] = (Math.random() - 0.5) * 20;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: colors.particle,
      size: 0.08,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer Parallax
    let targetX = 0;
    let targetY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Resize Handler
    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      wireMesh.rotation.x += delta * 0.15;
      wireMesh.rotation.y += delta * 0.2;
      coreMesh.rotation.x -= delta * 0.25;
      coreMesh.rotation.z += delta * 0.18;

      particles.rotation.y += delta * 0.04;

      // Smooth mouse follow
      camera.position.x += (targetX * 1.5 - camera.position.x) * 0.05;
      camera.position.y += (-targetY * 1.2 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      polyGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-50"
    />
  );
};
