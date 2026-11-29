import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { QuickProfileSection } from './components/QuickProfileSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { AchievementsSection } from './components/AchievementsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { ResumeSection } from './components/ResumeSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { EngineTestPage } from './engine3d/EngineTestPage';
import { ChapterProvider, useChapter } from './engine3d/chapters/ChapterContext';

// Authentication & Admin Portal
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './admin/components/AdminLayout';
import { AdminLoginPage } from './admin/pages/AdminLoginPage';
import { AdminVerifyOtpPage } from './admin/pages/AdminVerifyOtpPage';
import { AdminForgotPasswordPage } from './admin/pages/AdminForgotPasswordPage';
import { AdminResetPasswordPage } from './admin/pages/AdminResetPasswordPage';
import { AdminDashboardPage } from './admin/pages/AdminDashboardPage';
import { AdminSectionFoundationPage } from './admin/pages/AdminSectionFoundationPage';
import { AdminProfilePage } from './admin/pages/AdminProfilePage';
import { AdminEducationPage } from './admin/pages/AdminEducationPage';
import { AdminSkillsPage } from './admin/pages/AdminSkillsPage';
import { AdminProjectsPage } from './admin/pages/AdminProjectsPage';
import { AdminExperiencePage } from './admin/pages/AdminExperiencePage';
import { AdminCertificationsPage } from './admin/pages/AdminCertificationsPage';
import { AdminResumesPage } from './admin/pages/AdminResumesPage';
import { AdminFilesPage } from './admin/pages/AdminFilesPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { AdminMessagesPage } from './admin/pages/AdminMessagesPage';
import { AdminActivityLogsPage } from './admin/pages/AdminActivityLogsPage';
import { AdminPublishingPage } from './admin/pages/AdminPublishingPage';
import { AdminAnalyticsPage } from './admin/pages/AdminAnalyticsPage';
import { AdminQualityPage } from './admin/pages/AdminQualityPage';
import { AdminBackupsPage } from './admin/pages/AdminBackupsPage';
import { AdminEmailsPage } from './admin/pages/AdminEmailsPage';
import { AdminFontsPage } from './admin/pages/AdminFontsPage';
import { AdminThemesPage } from './admin/pages/AdminThemesPage';
import { AdminSocialLinksPage } from './admin/pages/AdminSocialLinksPage';
import { AdminWebsiteSettingsPage } from './admin/pages/AdminWebsiteSettingsPage';
import { AdminNavigationPage } from './admin/pages/AdminNavigationPage';
import { AdminSectionsPage } from './admin/pages/AdminSectionsPage';
import { VisualWebsiteEditorPage } from './admin/pages/VisualWebsiteEditorPage';
import { AdminAppearanceStudioPage } from './admin/pages/AdminAppearanceStudioPage';
import { AppearanceProvider } from './context/AppearanceContext';
import { CustomLinksProvider } from './context/CustomLinksContext';
import { analyticsTracker } from './services/analyticsTracker';

function PortfolioMain({
  onOpenAdmin,
}: {
  onOpenAdmin: () => void;
}) {
  const { navigateToSection } = useChapter();
  const dummyNoop = () => {};

  return (
    <div className="relative min-h-screen bg-white text-[#111111]">
      {/* 1. Top Navigation Header */}
      <Navbar onReplayIntro={dummyNoop} onOpenAdmin={onOpenAdmin} />

      {/* 2 - 12. Main Content Sections in Strict Sequence */}
      <main className="relative z-10 bg-white">
        {/* 2. Hero Section */}
        <HeroSection
          onExploreProjects={() => navigateToSection('projects')}
          onContactClick={() => navigateToSection('contact')}
          onReplayIntro={dummyNoop}
        />

        {/* 3. Professional Introduction / About */}
        <AboutSection />

        {/* 4. Quick Profile Information */}
        <QuickProfileSection />

        {/* 5. Technical Skills */}
        <SkillsSection />

        {/* 6. Featured Projects */}
        <ProjectsSection />

        {/* 7. Education */}
        <EducationSection />

        {/* 8. Experience and Internships */}
        <ExperienceSection />

        {/* 9. Achievements */}
        <AchievementsSection />

        {/* 10. Certifications */}
        <CertificationsSection />

        {/* 11. Resume Section */}
        <ResumeSection />

        {/* 12. Contact Section */}
        <ContactSection />
      </main>

      {/* 13. Footer */}
      <Footer />
    </div>
  );
}

function PublicPortfolioPage() {
  const navigate = useNavigate();

  const handleOpenAdmin = () => {
    navigate('/admin/dashboard');
  };

  return (
    <ChapterProvider>
      <div className="min-h-screen bg-white text-[#111111] selection:bg-[#315EFB] selection:text-white">
        <PortfolioMain
          onOpenAdmin={handleOpenAdmin}
        />
      </div>
    </ChapterProvider>
  );
}

export function App() {
  useEffect(() => {
    analyticsTracker.init();
  }, []);

  return (
    <BrowserRouter>
      <AppearanceProvider>
        <CustomLinksProvider>
          <AuthProvider>
            <Routes>
              {/* 1. Public Developer Portfolio & Real-Time 3D Chapters */}
              <Route path="/" element={<PublicPortfolioPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />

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
              <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
              <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />

              {/* 4. Protected Admin Dashboard Shell & All Management Routes */}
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
                <Route path="website-editor" element={<VisualWebsiteEditorPage />} />
                <Route path="dashboard/website-editor" element={<VisualWebsiteEditorPage />} />
                <Route path="backups" element={<AdminBackupsPage />} />
                <Route path="quality" element={<AdminQualityPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="publishing" element={<AdminPublishingPage />} />
                <Route path="activity-logs" element={<AdminActivityLogsPage />} />
                <Route path="website-settings" element={<AdminWebsiteSettingsPage />} />
                <Route path="navigation" element={<AdminNavigationPage />} />
                <Route path="sections" element={<AdminSectionsPage />} />

                {/* Appearance & Themes */}
                <Route path="appearance" element={<AdminAppearanceStudioPage />} />
                <Route path="dashboard/appearance" element={<AdminAppearanceStudioPage />} />
                <Route path="appearance/colors" element={<AdminAppearanceStudioPage />} />
                <Route path="appearance/components" element={<AdminAppearanceStudioPage />} />
                <Route path="appearance/fonts" element={<AdminFontsPage />} />
                <Route path="dashboard/appearance/fonts" element={<AdminFontsPage />} />
                <Route path="appearance/themes" element={<AdminThemesPage />} />
                <Route path="dashboard/appearance/themes" element={<AdminThemesPage />} />

                {/* Portfolio Content Management */}
                <Route path="profile" element={<AdminProfilePage />} />
                <Route path="content/social-links" element={<AdminSocialLinksPage />} />
                <Route path="dashboard/content/social-links" element={<AdminSocialLinksPage />} />
                <Route path="social-links" element={<AdminSocialLinksPage />} />
                <Route path="education" element={<AdminEducationPage />} />
                <Route path="skills" element={<AdminSkillsPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="experience" element={<AdminExperiencePage />} />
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
            <Route path="certifications" element={<AdminCertificationsPage />} />
            <Route path="resumes" element={<AdminResumesPage />} />
            <Route path="resume" element={<AdminResumesPage />} />
            <Route path="files" element={<AdminFilesPage />} />
            <Route path="documents" element={<AdminFilesPage />} />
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
            <Route path="emails" element={<AdminEmailsPage />} />
          </Route>

          {/* Catch-all redirect to public portfolio */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
          </AuthProvider>
        </CustomLinksProvider>
      </AppearanceProvider>
    </BrowserRouter>
  );
}

export default App;
