import * as THREE from 'three';

/**
 * ShaderUtilities:
 * Modular GLSL shaders providing Fresnel edge glows, cyber scanline pulses,
 * and animated procedural noise gradients for environmental materials.
 */
export class ShaderUtilities {
  /**
   * 1. Fresnel Edge Glow Shader Material
   */
  public static createFresnelMaterial(
    color: number = 0x10b981,
    bias: number = 0.1,
    power: number = 2.5
  ): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uBias: { value: bias },
        uPower: { value: power },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uBias;
        uniform float uPower;
        varying vec3 vNormal;
        varying vec3 vViewPosition;

        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = uBias + (1.0 - uBias) * pow(1.0 - max(dot(viewDir, vNormal), 0.0), uPower);
          gl_FragColor = vec4(uColor * fresnel, fresnel * 0.85);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }

  /**
   * 2. Grid Scanline / Wire Pulse Shader Material
   */
  public static createScanlineGridMaterial(
    color: number = 0x34d399,
    frequency: number = 8.0
  ): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uTime: { value: 0.0 },
        uFrequency: { value: frequency },
      },
      vertexShader: `
        varying vec3 vPosition;
        varying vec2 vUv;

        void main() {
          vPosition = position;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        uniform float uFrequency;
        varying vec2 vUv;
        varying vec3 vPosition;

        void main() {
          float line = sin((vUv.y * uFrequency) + (uTime * 3.0));
          float alpha = smoothstep(0.4, 0.95, line);
          gl_FragColor = vec4(uColor, alpha * 0.7);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
    });
  }

  /**
   * 3. Animated Noise Gradient Shader Material
   */
  public static createNoiseGradientMaterial(
    colorA: number = 0x064e3b,
    colorB: number = 0x10b981
  ): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColorA: { value: new THREE.Color(colorA) },
        uColorB: { value: new THREE.Color(colorB) },
        uTime: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          float wave = sin(vUv.x * 6.0 + uTime * 2.0) * cos(vUv.y * 6.0 + uTime * 1.5) * 0.5 + 0.5;
          vec3 col = mix(uColorA, uColorB, wave);
          gl_FragColor = vec4(col, 0.85);
        }
      `,
      transparent: true,
    });
  }
}
