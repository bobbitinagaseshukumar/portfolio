import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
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
import { ChapterProvider } from './engine3d/chapters/ChapterContext';

// Authentication & Admin Portal
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './admin/components/AdminLayout';
import { AdminLoginPage } from './admin/pages/AdminLoginPage';
import { AdminVerifyOtpPage } from './admin/pages/AdminVerifyOtpPage';
import { AdminForgotPasswordPage } from './admin/pages/AdminForgotPasswordPage';
import { AdminResetPasswordPage } from './admin/pages/AdminResetPasswordPage';
import { AdminDashboardPage } from './admin/pages/AdminDashboardPage';
import { AdminAchievementsPage } from './admin/pages/AdminAchievementsPage';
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
import { AdminMediaCenterPage } from './admin/pages/AdminMediaCenterPage';
import { AdminColorsPage } from './admin/pages/AdminColorsPage';
import { AdminHomepageVisibilityPage } from './admin/pages/AdminHomepageVisibilityPage';
import { AppearanceProvider } from './context/AppearanceContext';
import { CustomLinksProvider } from './context/CustomLinksContext';
import { SiteConfigProvider, useSiteConfig } from './context/SiteConfigContext';
import { PreviewSectionFrame } from './components/PreviewSectionFrame';
import { LearningJourneySection } from './components/LearningJourneySection';
import { analyticsTracker } from './services/analyticsTracker';

function CustomSectionRenderer({
  section,
}: {
  section: {
    sectionKey: string;
    name: string;
    displayTitle: string;
    subtitle: string | null;
    content: Record<string, any>;
    paddingY: string;
  };
}) {
  const { content } = section;
  return (
    <section id={section.sectionKey} className={`${section.paddingY || 'py-24'} bg-white border-t border-[#F1F5F9]`}>
      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        <div className="max-w-3xl text-left">
          {content.badge && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
              {content.badge}
            </span>
          )}
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            {content.heading || section.displayTitle || section.name}
          </h2>
          {(content.subtitle || section.subtitle) && (
            <p className="text-base sm:text-lg text-[#64748B] mt-3 leading-relaxed">
              {content.subtitle || section.subtitle}
            </p>
          )}
          {content.summary && (
            <p className="text-sm sm:text-base text-[#475569] mt-4 leading-relaxed">
              {content.summary}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function PortfolioMainInternal({
  onExploreProjects,
  onContactClick,
}: {
  onExploreProjects: () => void;
  onContactClick: () => void;
}) {
  const { sections, design, isDraftPreview } = useSiteConfig();
  const dummyNoop = () => {};

  const orderedSections =
    sections.length > 0
      ? [...sections].sort((a, b) => a.displayOrder - b.displayOrder)
      : [
          { sectionKey: 'header', name: 'Header', isVisible: true },
          { sectionKey: 'hero', name: 'Hero Section', isVisible: true },
          { sectionKey: 'about', name: 'About', isVisible: true },
          { sectionKey: 'quick-profile', name: 'Coding Profiles', isVisible: true },
          { sectionKey: 'skills', name: 'Technical Skills', isVisible: true },
          { sectionKey: 'projects', name: 'Selected Projects', isVisible: true },
          { sectionKey: 'education', name: 'Academic Education', isVisible: true },
          { sectionKey: 'experience', name: 'Work & Learning', isVisible: true },
          { sectionKey: 'achievements', name: 'Honors & Achievements', isVisible: true },
          { sectionKey: 'certifications', name: 'Verified Credentials', isVisible: true },
          { sectionKey: 'resume', name: 'Curriculum Vitae', isVisible: true },
          { sectionKey: 'contact', name: 'Direct Contact', isVisible: true },
          { sectionKey: 'footer', name: 'Footer', isVisible: true },
        ].map((s, idx) => ({
          ...s,
          id: `fallback-${s.sectionKey}`,
          displayTitle: s.name,
          subtitle: null,
          category: s.sectionKey === 'header' || s.sectionKey === 'footer' ? 'chrome' : 'content',
          iconKey: 'layout',
          isCore: true,
          isSystem: true,
          displayOrder: idx,
          layoutVariant: 'standard',
          backgroundType: 'default',
          alignment: 'left',
          paddingY: 'py-24',
          content: {},
          settings: {},
        }));

  const headerSection = orderedSections.find((s) => s.sectionKey === 'header');
  const footerSection = orderedSections.find((s) => s.sectionKey === 'footer');
  const bodySections = orderedSections.filter(
    (s) => s.sectionKey !== 'header' && s.sectionKey !== 'footer' && s.isVisible !== false
  );

  const renderSectionByKey = (sec: typeof orderedSections[number]) => {
    switch (sec.sectionKey) {
      case 'hero':
        return (
          <HeroSection
            onExploreProjects={onExploreProjects}
            onContactClick={onContactClick}
            onReplayIntro={dummyNoop}
          />
        );
      case 'about':
        return <AboutSection />;
      case 'quick-profile':
        return <QuickProfileSection />;
      case 'skills':
        return <SkillsSection />;
      case 'projects':
        return <ProjectsSection />;
      case 'education':
        return <EducationSection />;
      case 'experience':
        return <ExperienceSection />;
      case 'learning-journey':
        return <LearningJourneySection />;
      case 'achievements':
        return <AchievementsSection />;
      case 'certifications':
        return <CertificationsSection />;
      case 'resume':
        return <ResumeSection />;
      case 'contact':
        return <ContactSection />;
      default:
        return <CustomSectionRenderer section={sec} />;
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'var(--color-background, #FFFFFF)',
        color: 'var(--color-body, #111111)',
        fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)',
      }}
      className={`relative min-h-screen ${isDraftPreview ? 'overflow-x-clip' : ''}`}
    >
      {/* 1. Top Navigation Header */}
      {(!headerSection || headerSection.isVisible !== false) &&
        (headerSection ? (
          <PreviewSectionFrame section={headerSection}>
            <Navbar onReplayIntro={dummyNoop} />
          </PreviewSectionFrame>
        ) : (
          <Navbar onReplayIntro={dummyNoop} />
        ))}

      {/* 2 - N. Ordered Dynamic Main Content Sections */}
      <main
        style={{ backgroundColor: design.canvasBackground || '#FFFFFF' }}
        className="relative z-10"
      >
        {bodySections.map((sec) => (
          <PreviewSectionFrame key={sec.sectionKey} section={sec}>
            {renderSectionByKey(sec)}
          </PreviewSectionFrame>
        ))}
      </main>

      {/* Final. Footer */}
      {(!footerSection || footerSection.isVisible !== false) &&
        (footerSection ? (
          <PreviewSectionFrame section={footerSection}>
            <Footer />
          </PreviewSectionFrame>
        ) : (
          <Footer />
        ))}
    </div>
  );
}

function PublicPortfolioPage({ initialSection }: { initialSection?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDraftPreview } = useSiteConfig();

  const navigateAndScroll = (sectionId: string, routePath: string) => {
    if (!isDraftPreview && location.pathname !== routePath) {
      navigate(routePath);
    }
    const target = document.getElementById(sectionId);
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  // Scroll smoothly on direct route entry, refresh, or browser Back/Forward navigation
  useEffect(() => {
    if (isDraftPreview) return;
    const pathKey = location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    const targetSection = initialSection || (pathKey || 'hero');

    const timer = window.setTimeout(() => {
      if (targetSection === 'hero') {
        if (!location.hash) window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(targetSection);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }, 120);

    return () => window.clearTimeout(timer);
  }, [initialSection, isDraftPreview, location.hash, location.pathname]);

  return (
    <ChapterProvider>
      <div className="min-h-screen bg-white text-[#111111] selection:bg-[#315EFB] selection:text-white">
        <PortfolioMainInternal
          onExploreProjects={() => navigateAndScroll('projects', '/projects')}
          onContactClick={() => navigateAndScroll('contact', '/contact')}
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
        <SiteConfigProvider>
          <CustomLinksProvider>
            <AuthProvider>
              <Routes>
              {/* 1. Public Developer Portfolio Section Routes (Clean SPA URLs & Back/Forward Support) */}
              <Route path="/" element={<PublicPortfolioPage initialSection="hero" />} />
              <Route path="/about" element={<PublicPortfolioPage initialSection="about" />} />
              <Route path="/skills" element={<PublicPortfolioPage initialSection="skills" />} />
              <Route path="/projects" element={<PublicPortfolioPage initialSection="projects" />} />
              <Route path="/experience" element={<PublicPortfolioPage initialSection="experience" />} />
              <Route path="/education" element={<PublicPortfolioPage initialSection="education" />} />
              <Route path="/achievements" element={<PublicPortfolioPage initialSection="achievements" />} />
              <Route path="/certifications" element={<PublicPortfolioPage initialSection="certifications" />} />
              <Route path="/resume" element={<PublicPortfolioPage initialSection="resume" />} />
              <Route path="/contact" element={<PublicPortfolioPage initialSection="contact" />} />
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
                <Route path="dashboard/content" element={<AdminProfilePage />} />
                <Route path="dashboard/media" element={<AdminFilesPage />} />
                <Route path="dashboard/settings" element={<AdminWebsiteSettingsPage />} />
                <Route path="content" element={<AdminProfilePage />} />
                <Route path="settings" element={<AdminWebsiteSettingsPage />} />
                <Route path="backups" element={<AdminBackupsPage />} />
                <Route path="quality" element={<AdminQualityPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="publishing" element={<AdminPublishingPage />} />
                <Route path="activity-logs" element={<AdminActivityLogsPage />} />
                <Route path="website-settings" element={<AdminWebsiteSettingsPage />} />
                <Route path="navigation" element={<AdminNavigationPage />} />
                <Route path="sections" element={<AdminSectionsPage />} />
                <Route path="website-builder/visibility" element={<AdminHomepageVisibilityPage />} />

                {/* Appearance & Themes */}
                <Route path="appearance" element={<AdminAppearanceStudioPage />} />
                <Route path="dashboard/appearance" element={<AdminAppearanceStudioPage />} />
                <Route path="appearance/colors" element={<AdminColorsPage />} />
                <Route path="dashboard/appearance/colors" element={<AdminColorsPage />} />
                <Route path="appearance/components" element={<AdminAppearanceStudioPage />} />
                <Route path="appearance/fonts" element={<AdminFontsPage />} />
                <Route path="dashboard/appearance/fonts" element={<AdminFontsPage />} />
                <Route path="appearance/themes" element={<AdminThemesPage />} />
                <Route path="dashboard/appearance/themes" element={<AdminThemesPage />} />

                {/* Separate Website Links Manager */}
                <Route path="links" element={<AdminSocialLinksPage initialCategory="all" />} />
                <Route path="links/social" element={<AdminSocialLinksPage initialCategory="social-profiles" />} />
                <Route path="links/coding" element={<AdminSocialLinksPage initialCategory="coding-profiles" />} />
                <Route path="links/projects" element={<AdminSocialLinksPage initialCategory="project-links" />} />
                <Route path="links/contact" element={<AdminSocialLinksPage initialCategory="contact-links" />} />
                <Route path="links/custom" element={<AdminSocialLinksPage initialCategory="custom-links" />} />

                {/* Portfolio Content Management */}
                <Route path="profile" element={<AdminProfilePage />} />
                <Route path="content/social-links" element={<AdminSocialLinksPage initialCategory="all" />} />
                <Route path="dashboard/content/social-links" element={<AdminSocialLinksPage initialCategory="all" />} />
                <Route path="social-links" element={<AdminSocialLinksPage initialCategory="all" />} />
                <Route path="education" element={<AdminEducationPage />} />
                <Route path="skills" element={<AdminSkillsPage />} />
                <Route path="projects" element={<AdminProjectsPage />} />
                <Route path="experience" element={<AdminExperiencePage />} />
            <Route path="achievements" element={<AdminAchievementsPage />} />
            <Route path="certifications" element={<AdminCertificationsPage />} />
            <Route path="resumes" element={<AdminResumesPage />} />
            <Route path="resume" element={<AdminResumesPage />} />

            {/* Dedicated Media Management Center */}
            <Route path="media" element={<AdminMediaCenterPage initialTab="dashboard" />} />
            <Route path="media/dashboard" element={<AdminMediaCenterPage initialTab="dashboard" />} />
            <Route path="media/images" element={<AdminMediaCenterPage initialTab="images" />} />
            <Route path="media/upload" element={<AdminMediaCenterPage initialTab="upload" />} />
            <Route path="media/crop" element={<AdminMediaCenterPage initialTab="crop" />} />
            <Route path="media/documents" element={<AdminMediaCenterPage initialTab="documents" />} />
            <Route path="media/videos" element={<AdminMediaCenterPage initialTab="videos" />} />
            <Route path="media/history" element={<AdminMediaCenterPage initialTab="history" />} />
            <Route path="media/storage" element={<AdminMediaCenterPage initialTab="storage" />} />
            <Route path="files" element={<AdminFilesPage />} />
            <Route path="documents" element={<AdminMediaCenterPage initialTab="documents" />} />
            <Route path="dashboard/media" element={<AdminMediaCenterPage initialTab="dashboard" />} />

            {/* Communications */}
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="emails" element={<AdminEmailsPage />} />
          </Route>

          {/* Catch-all redirect to public portfolio */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
            </AuthProvider>
          </CustomLinksProvider>
        </SiteConfigProvider>
      </AppearanceProvider>
    </BrowserRouter>
  );
}

export default App;
