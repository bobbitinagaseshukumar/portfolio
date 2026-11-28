import { useState, useEffect } from 'react';
import { HulkCinematic } from './cinematic/HulkCinematic';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { EducationSection } from './components/EducationSection';
import { LearningJourneySection } from './components/LearningJourneySection';
import { AchievementsSection } from './components/AchievementsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { ResumeSection } from './components/ResumeSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminPortal } from './admin/AdminPortal';
import { EngineTestPage } from './engine3d/EngineTestPage';
import { PortfolioCanvas } from './engine3d/PortfolioCanvas';
import { ChapterProvider, useChapter } from './engine3d/chapters/ChapterContext';
import type { Engine3D } from './engine3d/Engine3D';
import type { PortfolioChaptersScene } from './engine3d/SceneRegistry';

function PortfolioMain({
  onReplayIntro,
  onOpenAdmin,
}: {
  onReplayIntro: () => void;
  onOpenAdmin: () => void;
}) {
  const { navigateToSection, setSynchronizer, setEngine } = useChapter();

  const handleEngineReady = (engineInstance: Engine3D) => {
    setEngine(engineInstance);
    // Retrieve the active PortfolioChaptersScene to bind scroll synchronizer
    const activeScene = engineInstance.sceneManager.getActiveScene() as PortfolioChaptersScene | null;
    if (activeScene && activeScene.scrollSynchronizer) {
      setSynchronizer(activeScene.scrollSynchronizer);
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* 3D Background Canvas Layer (Fixed, Single Canvas, Behind Content) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-60">
        <PortfolioCanvas
          initialScene="PortfolioChapters"
          className="w-full h-full"
          onEngineReady={handleEngineReady}
        />
      </div>

      {/* Navigation Header */}
      <Navbar onReplayIntro={onReplayIntro} onOpenAdmin={onOpenAdmin} />

      {/* Scrollable Content Layer (All 11 Chapters in sequence) */}
      <main className="relative z-10">
        <HeroSection
          onExploreProjects={() => navigateToSection('projects')}
          onContactClick={() => navigateToSection('contact')}
          onReplayIntro={onReplayIntro}
        />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <EducationSection />
        <LearningJourneySection />
        <AchievementsSection />
        <CertificationsSection />
        <ResumeSection />
        <ContactSection />
      </main>

      {/* Outro / Footer */}
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

export function App() {
  const isDirectAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  const isDirectEngineTest =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/engine-test') || window.location.pathname.startsWith('/test3d'));

  const [showIntro, setShowIntro] = useState(!isDirectAdmin && !isDirectEngineTest);
  const [replayCount, setReplayCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(isDirectAdmin);
  const [showEngineTest, setShowEngineTest] = useState(isDirectEngineTest);

  // Synchronize browser history and deep linking
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/admin')) {
        setShowAdmin(true);
        setShowEngineTest(false);
        setShowIntro(false);
      } else if (path.startsWith('/engine-test') || path.startsWith('/test3d')) {
        setShowEngineTest(true);
        setShowAdmin(false);
        setShowIntro(false);
      } else {
        setShowAdmin(false);
        setShowEngineTest(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
    setReplayCount((prev) => prev + 1);
  };

  const handleOpenAdmin = () => {
    setShowAdmin(true);
    if (!window.location.pathname.startsWith('/admin')) {
      window.history.pushState(null, '', '/admin/dashboard');
    }
  };

  const handleCloseAdmin = () => {
    setShowAdmin(false);
    if (window.location.pathname.startsWith('/admin')) {
      window.history.pushState(null, '', '/');
    }
  };

  const handleOpenEngineTest = () => {
    setShowEngineTest(true);
    if (!window.location.pathname.startsWith('/engine-test')) {
      window.history.pushState(null, '', '/engine-test');
    }
  };

  const handleCloseEngineTest = () => {
    setShowEngineTest(false);
    if (window.location.pathname.startsWith('/engine-test') || window.location.pathname.startsWith('/test3d')) {
      window.history.pushState(null, '', '/');
    }
  };

  return (
    <ChapterProvider>
      <div className="min-h-screen bg-[#050807] text-zinc-100 selection:bg-emerald-500 selection:text-black">
        {/* 1. Real-Time 3D Opening Cinematic Intro */}
        {showIntro ? (
          <HulkCinematic
            onIntroComplete={handleIntroComplete}
            replayTrigger={replayCount}
          />
        ) : (
          /* 2. Public Cinematic Developer Portfolio with Integrated 3D Chapters */
          <PortfolioMain
            onReplayIntro={handleReplayIntro}
            onOpenAdmin={handleOpenAdmin}
          />
        )}

        {/* 3. Secure Admin Portal Modal & Deep Link Route */}
        {showAdmin && (
          <AdminPortal
            onClose={handleCloseAdmin}
            onOpenEngineTest={handleOpenEngineTest}
          />
        )}

        {/* 4. Development Reusable 3D Engine Test Environment */}
        {showEngineTest && (
          <EngineTestPage onBackToPortfolio={handleCloseEngineTest} />
        )}
      </div>
    </ChapterProvider>
  );
}

export default App;
