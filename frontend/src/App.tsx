import { useState } from 'react';
import { HulkCinematic } from './cinematic/HulkCinematic';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { EducationSection } from './components/EducationSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminPortal } from './admin/AdminPortal';
import { EngineTestPage } from './engine3d/EngineTestPage';

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [replayCount, setReplayCount] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showEngineTest, setShowEngineTest] = useState(false);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
    setReplayCount((prev) => prev + 1);
  };

  const scrollToProjects = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#050807] text-zinc-100 selection:bg-emerald-500 selection:text-black">
      {/* 1. Real-Time 3D Hulk Ground Smash Cinematic Intro */}
      {showIntro ? (
        <HulkCinematic
          onIntroComplete={handleIntroComplete}
          replayTrigger={replayCount}
        />
      ) : (
        /* 2. Public Cinematic Developer Portfolio */
        <div className="relative">
          <Navbar
            onReplayIntro={handleReplayIntro}
            onOpenAdmin={() => setShowAdmin(true)}
          />

          <main>
            <HeroSection
              onExploreProjects={scrollToProjects}
              onContactClick={scrollToContact}
              onReplayIntro={handleReplayIntro}
            />
            <AboutSection />
            <SkillsSection />
            <ProjectsSection />
            <EducationSection />
            <ContactSection />
          </main>

          <Footer />
        </div>
      )}

      {/* 3. Secure Admin Portal Modal */}
      {showAdmin && (
        <AdminPortal
          onClose={() => setShowAdmin(false)}
          onOpenEngineTest={() => setShowEngineTest(true)}
        />
      )}

      {/* 4. Development Reusable 3D Engine Test Environment */}
      {showEngineTest && (
        <EngineTestPage onBackToPortfolio={() => setShowEngineTest(false)} />
      )}
    </div>
  );
}

export default App;
