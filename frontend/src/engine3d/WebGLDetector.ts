/**
 * WebGLDetector:
 * Robust detection of WebGL and WebGL2 capabilities with renderer profiling.
 */
export class WebGLDetector {
  private static cachedResult: {
    webgl: boolean;
    webgl2: boolean;
    renderer: string;
    vendor: string;
    maxTextureSize: number;
    errorReason?: string;
  } | null = null;

  public static detect() {
    if (this.cachedResult) return this.cachedResult;

    try {
      const canvas = document.createElement('canvas');
      const gl2 = canvas.getContext('webgl2');
      const gl1 = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

      const gl = (gl2 || gl1) as WebGLRenderingContext | null;

      if (!gl) {
        this.cachedResult = {
          webgl: false,
          webgl2: false,
          renderer: 'None',
          vendor: 'None',
          maxTextureSize: 0,
          errorReason: 'WebGL context creation failed on device.',
        };
        return this.cachedResult;
      }

      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : 'Generic GPU';
      const vendor = debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : 'Generic Vendor';
      const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;

      this.cachedResult = {
        webgl: true,
        webgl2: Boolean(gl2),
        renderer: String(renderer),
        vendor: String(vendor),
        maxTextureSize: Number(maxTextureSize),
      };

      return this.cachedResult;
    } catch (err: any) {
      this.cachedResult = {
        webgl: false,
        webgl2: false,
        renderer: 'Unknown',
        vendor: 'Unknown',
        maxTextureSize: 0,
        errorReason: err?.message || 'WebGL check encountered an unhandled exception.',
      };
      return this.cachedResult;
    }
  }

  public static isSupported(): boolean {
    return this.detect().webgl;
  }
}
