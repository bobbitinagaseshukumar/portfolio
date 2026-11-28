# Portfolio 3D Chapter System & Scene Integration Architecture

This document details the configuration-driven 3D chapter system implemented in STEP 6, connecting portfolio content sections to 3D background scenes, camera choreographies, and virtualized scroll synchronization.

---

## 1. Chapter Registry Architecture

All portfolio scenes are organized as **11 discrete chapters** configured via `PORTFOLIO_CHAPTERS` in `frontend/src/engine3d/chapters/ChapterRegistry.ts`:

| Index | Chapter ID | Section DOM ID | Name | 3D Scene Object | Lighting Preset |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `intro` | `#hero` | Introduction | `IntroCrystal` | `neonEmerald` |
| **02** | `about` | `#about` | About Me | `AboutMonolith` | `dramaticCinematic` |
| **03** | `skills` | `#skills` | Skills & Tech | `SkillsConstellation` | `studio` |
| **04** | `projects` | `#projects` | Featured Projects | `ProjectsPrism` | `neonEmerald` |
| **05** | `education` | `#education` | Education | `EducationPedestal` | `studio` |
| **06** | `learning` | `#learning` | Learning Journey | `LearningSpiral` | `dramaticCinematic` |
| **07** | `achievements` | `#achievements` | Achievements | `AchievementOctahedron` | `neonEmerald` |
| **08** | `certifications`| `#certifications`| Certifications | `CertMedallion` | `studio` |
| **09** | `resume` | `#resume` | Resume & Docs | `ResumeSlate` | `minimalAmbient` |
| **10** | `contact` | `#contact` | Contact & Connect | `ContactBeacon` | `neonEmerald` |
| **11** | `outro` | `#outro` | Outro / Footer | `OutroTorus` | `minimalAmbient` |

---

## 2. Chapter Configuration Format

Each chapter is defined using strict TypeScript typing:

```typescript
export interface PortfolioChapter {
  id: string;
  name: string;
  sectionId: string;
  scrollRange: [number, number]; // [startProgress, endProgress]
  camera: {
    desktop: ResponsiveCameraSetting;
    tablet: ResponsiveCameraSetting;
    mobile: ResponsiveCameraSetting;
    duration?: number;
    easing?: string;
  };
  lightingPreset: LightingPreset;
  sceneObjectName: string;
  enabled: boolean;
  interaction?: { hoverable: boolean; clickable: boolean };
  minQuality?: QualityLevel;
}
```

---

## 3. Scroll Synchronization Flow

```
[Lenis Smooth Scroll Engine]
           │
           ▼
[GSAP ScrollTrigger Proxy]
           │
           ▼
[ScrollController (Singleton)]
           │
           ▼
[ChapterScrollSynchronizer]
    ├── Global Progress (0.0 to 1.0)
    ├── Active Chapter Lookup
    ├── Chapter Progress (0.0 to 1.0)
    └── Velocity & Direction ('up' | 'down')
           │
           ▼
[ChapterTransitionController] ──► [CameraManager / LightingSystem / ChapterSceneObjects]
```

### Key Guarantees:
1. **Single Canvas Instance**: A single Three.js Canvas is mounted once at `fixed inset-0 z-0` behind DOM content.
2. **Cancellation & Interruption Safety**: If a visitor rapidly scrolls across multiple chapters, in-flight GSAP tweens are immediately killed and redirected to the target state to prevent camera desynchronization.
3. **No Duplicate Scroll Listeners**: Virtual scroll events flow through Lenis into a single observer.

---

## 4. Responsive Camera Preset System

Each chapter specifies unique camera positions and field of view for **Desktop**, **Tablet**, and **Mobile** screen widths:
- Mobile ($< 768\text{px}$): Pulled back on the z-axis with higher FOV ($55^\circ$) to accommodate vertical screen ratios.
- Tablet ($768\text{px} - 1024\text{px}$): Balanced coordinates ($50^\circ\text{ FOV}$).
- Desktop ($> 1024\text{px}$): Cinematic angle ($45^\circ\text{ FOV}$) positioned to offset the content reading column.

---

## 5. React & 3D Communication Layer (`ChapterContext.tsx`)

The React UI interacts with the 3D engine via the `useChapter()` hook:

```tsx
const { activeChapter, chapterProgress, globalProgress, navigateToSection } = useChapter();

// Jump smoothly to any chapter or section
navigateToSection('projects');
```

- **Separation of Concerns**: The 3D engine does not mutate React DOM components.
- **Graceful Fallback**: If WebGL is unavailable or the user prefers reduced motion, `PortfolioCanvas` mounts `StaticVisualFallback` without crashing or blocking scrollable content.

---

## 6. Testing Instructions

### Run Development Server
```bash
cd frontend
npm run dev
```

1. **Verify Scroll Tracking**: Scroll through the page and observe the active chapter pill highlight in the navbar as each section comes into view.
2. **Verify Camera Choreography**: Observe smooth camera panning and subtle neutral geometry rotations for each chapter.
3. **Verify Rapid Scrolling**: Scroll quickly to the bottom and top; confirm camera and lighting seamlessly arrive at the final state without jitter or memory leaks.
4. **Verify Direct Navigation**: Click any navbar link (About, Skills, Projects, Education, Journey, Achievements, Contact); confirm smooth scroll to section with instantaneous chapter synchronization.
