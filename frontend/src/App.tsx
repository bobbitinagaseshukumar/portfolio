import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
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
import { EngineTestPage } from './engine3d/EngineTestPage';
import { PortfolioCanvas } from './engine3d/PortfolioCanvas';
import { ChapterProvider, useChapter } from './engine3d/chapters/ChapterContext';
import type { Engine3D } from './engine3d/Engine3D';
import type { PortfolioChaptersScene } from './engine3d/SceneRegistry';

// Authentication & Admin Portal
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './admin/components/AdminLayout';
import { AdminLoginPage } from './admin/pages/AdminLoginPage';
import { AdminVerifyOtpPage } from './admin/pages/AdminVerifyOtpPage';
import { AdminDashboardPage } from './admin/pages/AdminDashboardPage';
import { AdminSectionFoundationPage } from './admin/pages/AdminSectionFoundationPage';
import { AdminMessagesPage } from './admin/pages/AdminMessagesPage';
import { AdminActivityLogsPage } from './admin/pages/AdminActivityLogsPage';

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

function PublicPortfolioPage() {
  const [showIntro, setShowIntro] = useState(true);
  const [replayCount, setReplayCount] = useState(0);
  const navigate = useNavigate();

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
    setReplayCount((prev) => prev + 1);
  };

  const handleOpenAdmin = () => {
    navigate('/admin/dashboard');
  };

  return (
    <ChapterProvider>
      <div className="min-h-screen bg-[#050807] text-zinc-100 selection:bg-emerald-500 selection:text-black">
        {showIntro ? (
          <HulkCinematic
            onIntroComplete={handleIntroComplete}
            replayTrigger={replayCount}
          />
        ) : (
          <PortfolioMain
            onReplayIntro={handleReplayIntro}
            onOpenAdmin={handleOpenAdmin}
          />
        )}
      </div>
    </ChapterProvider>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* 1. Public Developer Portfolio & Real-Time 3D Chapters */}
          <Route path="/" element={<PublicPortfolioPage />} />

          {/* 2. 3D Engine Diagnostics Test Environment */}
          <Route
            path="/engine-test"
            element={<EngineTestPage onBackToPortfolio={() => (window.location.href = '/')} />}
          />
          <Route
            path="/test3d"
            element={<EngineTestPage onBackToPortfolio={() => (window.location.href = '/')} />}
          />

          {/* 3. Admin Authentication Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/verify-otp" element={<AdminVerifyOtpPage />} />

          {/* 4. Protected Admin Dashboard Shell & All 14 Management Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {/* Core Management */}
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="activity-logs" element={<AdminActivityLogsPage />} />
            <Route
              path="website-settings"
              element={
                <AdminSectionFoundationPage
                  sectionKey="website-settings"
                  title="Global Website Settings"
                  description="Website configuration, contact delivery endpoints, and performance settings."
                  endpoint="/v1/settings"
                  searchKey="key"
                  columns={[
                    { key: 'key', header: 'Setting Key', sortable: true },
                    { key: 'value', header: 'Configured Value' },
                  ]}
                />
              }
            />

            {/* Portfolio Content Management */}
            <Route
              path="profile"
              element={
                <AdminSectionFoundationPage
                  sectionKey="profile"
                  title="Profile Details"
                  description="Core personal identity, university credentials, and biography."
                  endpoint="/v1/profile"
                  searchKey="name"
                  columns={[
                    { key: 'name', header: 'Full Name', sortable: true },
                    { key: 'degree', header: 'Degree / Major', sortable: true },
                    { key: 'college', header: 'Institution' },
                    { key: 'cgpa', header: 'CGPA' },
                    { key: 'graduationYear', header: 'Graduation Year' },
                  ]}
                />
              }
            />
            <Route
              path="education"
              element={
                <AdminSectionFoundationPage
                  sectionKey="education"
                  title="Academic History"
                  description="Accredited degree courses, academic scores, and educational institutions."
                  endpoint="/v1/education"
                  searchKey="degree"
                  columns={[
                    { key: 'degree', header: 'Degree Program', sortable: true },
                    { key: 'institution', header: 'Institution', sortable: true },
                    { key: 'period', header: 'Duration Period' },
                    { key: 'score', header: 'Academic Score' },
                  ]}
                />
              }
            />
            <Route
              path="skills"
              element={
                <AdminSectionFoundationPage
                  sectionKey="skills"
                  title="Technical Skills Matrix"
                  description="Languages, frameworks, WebGL, algorithms, and technical proficiencies."
                  endpoint="/v1/skills"
                  searchKey="name"
                  columns={[
                    { key: 'name', header: 'Skill Name', sortable: true },
                    { key: 'category', header: 'Category', sortable: true },
                    { key: 'level', header: 'Proficiency Level' },
                  ]}
                />
              }
            />
            <Route
              path="projects"
              element={
                <AdminSectionFoundationPage
                  sectionKey="projects"
                  title="Showcase Projects"
                  description="Portfolio showcase projects, tech stacks, repository links, and live demos."
                  endpoint="/v1/projects"
                  searchKey="title"
                  columns={[
                    { key: 'title', header: 'Project Title', sortable: true },
                    { key: 'category', header: 'Category', sortable: true },
                    {
                      key: 'technologies',
                      header: 'Tech Stack',
                      render: (row) =>
                        Array.isArray(row.technologies)
                          ? row.technologies.slice(0, 3).join(', ')
                          : row.technologies,
                    },
                  ]}
                />
              }
            />
            <Route
              path="experience"
              element={
                <AdminSectionFoundationPage
                  sectionKey="experience"
                  title="Work & Leadership Experience"
                  description="Internships, student community leadership, and open-source contributions."
                  searchKey="title"
                  initialData={[
                    {
                      id: 'exp-1',
                      title: 'Technical Lead & Full-Stack Developer',
                      organization: 'Student Technical Community',
                      period: '2025 – Present',
                      status: 'active',
                    },
                    {
                      id: 'exp-2',
                      title: 'Open-Source Contributor',
                      organization: 'Three.js / WebGL Developer Ecosystem',
                      period: '2024 – Present',
                      status: 'published',
                    },
                  ]}
                  columns={[
                    { key: 'title', header: 'Position / Role', sortable: true },
                    { key: 'organization', header: 'Organization', sortable: true },
                    { key: 'period', header: 'Duration Period' },
                  ]}
                />
              }
            />
            <Route
              path="achievements"
              element={
                <AdminSectionFoundationPage
                  sectionKey="achievements"
                  title="Honors & Achievements"
                  description="Academic excellence honors, competitive programming ranks, and hackathons."
                  searchKey="title"
                  initialData={[
                    {
                      id: 'ach-1',
                      title: 'Top Academic Performer — 9.2 CGPA',
                      issuer: "Vignan's Lara Institute of Technology & Science",
                      year: '2025',
                      status: 'published',
                    },
                    {
                      id: 'ach-2',
                      title: 'Code Odyssey Hackathon Finalist',
                      issuer: 'Regional Engineering Symposium',
                      year: '2025',
                      status: 'published',
                    },
                  ]}
                  columns={[
                    { key: 'title', header: 'Honor / Recognition', sortable: true },
                    { key: 'issuer', header: 'Issuing Organization', sortable: true },
                    { key: 'year', header: 'Year' },
                  ]}
                />
              }
            />
            <Route
              path="certifications"
              element={
                <AdminSectionFoundationPage
                  sectionKey="certifications"
                  title="Professional Certifications"
                  description="Verified cloud credentials, certifications, and technical accreditations."
                  searchKey="title"
                  initialData={[
                    {
                      id: 'cert-1',
                      title: 'AWS Certified Cloud Practitioner',
                      issuer: 'Amazon Web Services',
                      status: 'published',
                    },
                    {
                      id: 'cert-2',
                      title: 'Three.js Journey WebGL Specialization',
                      issuer: 'Bruno Simon',
                      status: 'published',
                    },
                  ]}
                  columns={[
                    { key: 'title', header: 'Certification Title', sortable: true },
                    { key: 'issuer', header: 'Issuing Body', sortable: true },
                  ]}
                />
              }
            />
            <Route
              path="resume"
              element={
                <AdminSectionFoundationPage
                  sectionKey="resume"
                  title="Resume & Curriculum Vitae"
                  description="Curriculum vitae metadata, download URLs, and version control."
                  endpoint="/v1/resume"
                  searchKey="title"
                  columns={[
                    { key: 'title', header: 'Document Title' },
                    { key: 'version', header: 'Version Tag' },
                    { key: 'updatedAt', header: 'Last Updated' },
                  ]}
                />
              }
            />
            <Route
              path="documents"
              element={
                <AdminSectionFoundationPage
                  sectionKey="documents"
                  title="Official Documents Storage"
                  description="Academic transcripts, recommendation letters, and official credentials."
                  searchKey="title"
                  initialData={[
                    {
                      id: 'doc-1',
                      title: 'B.Tech Academic Grade Sheet (Sem 1)',
                      category: 'Academic Record',
                      status: 'published',
                    },
                    {
                      id: 'doc-2',
                      title: 'Official Technical Resume (PDF v2.1)',
                      category: 'Career Document',
                      status: 'published',
                    },
                  ]}
                  columns={[
                    { key: 'title', header: 'Document Name', sortable: true },
                    { key: 'category', header: 'Category', sortable: true },
                  ]}
                />
              }
            />
            <Route
              path="media"
              element={
                <AdminSectionFoundationPage
                  sectionKey="media"
                  title="Media & 3D Assets Library"
                  description="Project cover images, 3D glTF/GLB models, textures, and environmental maps."
                  searchKey="title"
                  initialData={[
                    {
                      id: 'media-1',
                      title: 'cinematic-ground-crater.glb',
                      category: '3D Mesh',
                      status: 'active',
                    },
                    {
                      id: 'media-2',
                      title: 'profile-headshot-seshu.jpg',
                      category: 'Raster Image',
                      status: 'published',
                    },
                    {
                      id: 'media-3',
                      title: 'project-threejs-showcase.png',
                      category: 'Project Thumbnail',
                      status: 'published',
                    },
                  ]}
                  columns={[
                    { key: 'title', header: 'Asset Name', sortable: true },
                    { key: 'category', header: 'Asset Type', sortable: true },
                  ]}
                />
              }
            />

            {/* Communications */}
            <Route path="messages" element={<AdminMessagesPage />} />
          </Route>

          {/* Catch-all redirect to public portfolio */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
