# Asset Loading & Model Pipeline Guide

This guide establishes the production guidelines for importing 3D models and assets into future stages of the portfolio.

## 1. Recommended File Formats & Standards

- **Format**: Binary GLTF (`.glb`) is mandatory for all production models (includes embedded buffers and textures in a single package).
- **Compression**: Draco geometry compression or KTX2/Basis Universal texture compression recommended for models larger than 5 MB.
- **Scale**: $1.0\text{ Three.js unit} = 1.0\text{ meter}$.
- **Origin**: Models should be centered at $(0, 0, 0)$ with feet planted at $y = 0$.

## 2. Performance Budgets

| Asset Type | Maximum Triangles | Max Texture Resolution | Target File Size |
| :--- | :--- | :--- | :--- |
| **Hero Character / Object** | $30{,}000 - 60{,}000$ tris | $2048 \times 2048$ (PBR) | $\le 8\text{ MB}$ |
| **Secondary Props** | $5{,}000 - 15{,}000$ tris | $1024 \times 1024$ | $\le 2\text{ MB}$ |
| **Environment Pieces** | $10{,}000 - 30{,}000$ tris | $1024 \times 1024$ | $\le 4\text{ MB}$ |
| **Debris / Particles** | $100 - 500$ tris/mesh | Vertex color or simple map | $< 500\text{ KB}$ |

## 3. Asset Loading Pipeline

### Loading with Progress Tracking
```typescript
import { ModelLoader } from './engine3d/ModelLoader';

const loader = new ModelLoader();
const model = await loader.load('/models/titan.glb', (progress) => {
  console.log(`Downloading: ${progress.percentage}%`);
});
```

### Preloading Batched Models
```typescript
import { ModelPreloader } from './engine3d/ModelPreloader';

const preloader = new ModelPreloader();
preloader.add('/models/scene_props.glb');
preloader.add('/models/titan.glb');

await preloader.start((summary) => {
  console.log(`Preloader: ${summary.overallPercentage}% complete`);
});
```

Models are stored in `ModelCache` automatically to prevent duplicate network downloads.
