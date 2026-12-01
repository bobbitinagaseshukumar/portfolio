import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Save,
  Radio,
  Layers,
  Sparkles,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Wand2,
  CheckCircle2,
  Code2,
  User,
  GraduationCap,
  Briefcase,
  Trophy,
  Award,
  FileText,
  Mail,
  Share2,
} from 'lucide-react';
import { sectionsService, type SectionRecord } from '../../services/sectionsService';
import { appearanceService } from '../../services/appearanceService';
import { publishingService } from '../../services/publishingService';
import { useAppearance } from '../../context/AppearanceContext';
import { HeroSection } from '../../components/HeroSection';
import { AboutSection } from '../../components/AboutSection';
import { QuickProfileSection } from '../../components/QuickProfileSection';
import { SkillsSection } from '../../components/SkillsSection';
import { ProjectsSection } from '../../components/ProjectsSection';
import { EducationSection } from '../../components/EducationSection';
import { ExperienceSection } from '../../components/ExperienceSection';
import { AchievementsSection } from '../../components/AchievementsSection';
import { CertificationsSection } from '../../components/CertificationsSection';
import { ResumeSection } from '../../components/ResumeSection';
import { ContactSection } from '../../components/ContactSection';
import { Footer } from '../../components/Footer';

type DeviceMode = 'desktop' | 'laptop' | 'tablet' | 'mobile';

interface SectionNode {
  id: string;
  key: string;
  name: string;
  icon: React.ElementType;
  componentName: string;
  isVisible: boolean;
  order: number;
}

const DEFAULT_TREE_SECTIONS: SectionNode[] = [
  { id: 'sec-hero', key: 'hero', name: 'Hero Section', icon: Sparkles, componentName: 'HeroSection', isVisible: true, order: 1 },
  { id: 'sec-about', key: 'about', name: 'About & Principles', icon: User, componentName: 'AboutSection', isVisible: true, order: 2 },
  { id: 'sec-profiles', key: 'quick-profile', name: 'Coding Profiles', icon: Share2, componentName: 'QuickProfileSection', isVisible: true, order: 3 },
  { id: 'sec-skills', key: 'skills', name: 'Technical Skills', icon: Code2, componentName: 'SkillsSection', isVisible: true, order: 4 },
  { id: 'sec-projects', key: 'projects', name: 'Selected Projects', icon: Layers, componentName: 'ProjectsSection', isVisible: true, order: 5 },
  { id: 'sec-education', key: 'education', name: 'Academic Education', icon: GraduationCap, componentName: 'EducationSection', isVisible: true, order: 6 },
  { id: 'sec-experience', key: 'experience', name: 'Work & Learning', icon: Briefcase, componentName: 'ExperienceSection', isVisible: true, order: 7 },
  { id: 'sec-achievements', key: 'achievements', name: 'Honors & Laurels', icon: Trophy, componentName: 'AchievementsSection', isVisible: true, order: 8 },
  { id: 'sec-certifications', key: 'certifications', name: 'Verified Credentials', icon: Award, componentName: 'CertificationsSection', isVisible: true, order: 9 },
  { id: 'sec-resume', key: 'resume', name: 'Curriculum Vitae', icon: FileText, componentName: 'ResumeSection', isVisible: true, order: 10 },
  { id: 'sec-contact', key: 'contact', name: 'Direct Contact', icon: Mail, componentName: 'ContactSection', isVisible: true, order: 11 },
];

export const VisualWebsiteEditorPage: React.FC = () => {
  const { typography, refreshAppearance } = useAppearance();

  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [mobilePane, setMobilePane] = useState<'tree' | 'preview' | 'inspector'>('preview');
  const [dbSections, setDbSections] = useState<SectionRecord[]>([]);
  const [sections, setSections] = useState<SectionNode[]>(DEFAULT_TREE_SECTIONS);
  const [selectedSectionKey, setSelectedSectionKey] = useState<string>('hero');
  const [activeTab, setActiveTab] = useState<'content' | 'layout' | 'typography' | 'visibility'>('content');
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Section Config State for contextual inspector
  const [sectionConfigs, setSectionConfigs] = useState<Record<string, any>>({
    hero: {
      heading: 'Building digital experiences that feel different.',
      nameBadge: 'Naga Seshu Kumar',
      subtitle: 'Full Stack & Applied AI Developer',
      availability: 'Available for Projects & Internships',
      primaryBtnText: 'Explore Projects',
      secondaryBtnText: 'Download Resume',
      show3D: true,
      glowAccent: 'indigo',
      paddingY: 'pt-32 pb-20',
      alignment: 'left',
    },
    about: {
      badge: '01 / Perspective & Journey',
      heading: 'Architecting the future of software with curiosity and craft.',
      college: "Vignan's Lara Institute of Technology & Science",
      cgpa: '9.2',
      p1Title: 'Clean Architecture',
      p2Title: 'User Centricity',
      p3Title: 'Relentless Curiosity',
      accentColor: 'rose',
    },
    skills: {
      badge: '03 / Technical Matrix',
      heading: 'Tools, technologies & engineering proficiencies.',
      layoutMode: 'categorized_cards',
      showProficiency: true,
      columns: 3,
    },
    projects: {
      badge: '05 / Selected Engineering Work',
      heading: 'Engineered with precision. Built for real-world impact.',
      layoutStyle: 'featured_hero_and_grid',
      columns: 3,
      showLiveDemo: true,
      showGithub: true,
    },
    education: {
      badge: '04 / Academic Qualifications',
      institution: "Vignan's Lara Institute of Technology & Science",
      degree: 'B.Tech — CSM',
      cgpa: '9.20',
      years: '2025 – 2029 (Class of 2029)',
      timelineColor: 'indigo',
    },
    experience: {
      badge: '06 / Practical Journey',
      showResponsibilities: true,
      timelineStyle: 'role_cards',
    },
    achievements: {
      badge: '07 / Recognitions & Milestones',
      accentColor: 'amber',
      columns: 3,
    },
    certifications: {
      badge: '08 / Verified Credentials',
      previewMode: 'modal_zoom',
      columns: 3,
    },
    resume: {
      badge: '09 / Verified Curriculum Vitae',
      downloadBtnText: 'Download Resume (PDF)',
      previewBtnText: 'Preview in Browser',
      accentBorder: 'gradient_indigo',
    },
    contact: {
      badge: '10 / Direct Communication',
      heading: "Let's build something remarkable together.",
      email: 'contact@nagaseshukumar.dev',
      responseGuarantee: 'Replies within 24 hours',
      showCategories: true,
    },
  });

  // Load sections from DB if available
  useEffect(() => {
    sectionsService
      .getAllSections()
      .then((items: SectionRecord[]) => {
        if (items && items.length > 0) {
          setDbSections(items);
          const merged = DEFAULT_TREE_SECTIONS.map((dt) => {
            const found = items.find((i: SectionRecord) => i.sectionKey === dt.key);
            return found ? { ...dt, isVisible: found.isEnabled } : dt;
          });
          setSections(merged.sort((a, b) => a.order - b.order));
          setSectionConfigs((prev) => {
            const next = { ...prev };
            for (const item of items) {
              if (item.settings && typeof item.settings === 'object') {
                next[item.sectionKey] = { ...(next[item.sectionKey] || {}), ...item.settings };
              }
            }
            return next;
          });
        }
      })
      .catch(() => {});
  }, []);

  const selectedNode = sections.find((s) => s.key === selectedSectionKey) || sections[0];
  const currentConfig = sectionConfigs[selectedSectionKey] || {};

  const handleConfigChange = (field: string, value: any) => {
    setSectionConfigs((prev) => ({
      ...prev,
      [selectedSectionKey]: {
        ...prev[selectedSectionKey],
        [field]: value,
      },
    }));
  };

  const handleToggleSectionVisibility = async (key: string) => {
    const targetNode = sections.find((s) => s.key === key);
    const nextVisible = targetNode ? !targetNode.isVisible : true;
    setSections((prev) =>
      prev.map((s) => (s.key === key ? { ...s, isVisible: nextVisible } : s))
    );
    const dbMatch = dbSections.find((s) => s.sectionKey === key);
    if (dbMatch) {
      try {
        await sectionsService.toggleEnabled(dbMatch.id, nextVisible);
      } catch {
        // Reverted only if user refreshes; feedback shown on explicit save/publish
      }
    }
  };

  const handleMoveSection = (key: string, direction: 'up' | 'down') => {
    const idx = sections.findIndex((s) => s.key === key);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;

    const copy = [...sections];
    const temp = copy[idx];
    copy[idx] = copy[targetIdx];
    copy[targetIdx] = temp;

    const updated = copy.map((s, i) => ({ ...s, order: i + 1 }));
    setSections(updated);
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setSaveFeedback(null);
    setSaveError(null);
    try {
      await publishingService.saveDraft({
        entityType: 'section',
        entityId: selectedSectionKey,
        title: `${selectedNode.name} Draft Configuration`,
        draftData: {
          sectionKey: selectedSectionKey,
          config: currentConfig,
          sectionsOrder: sections.map((s) => ({ key: s.key, order: s.order, isVisible: s.isVisible })),
        },
        changeSummary: `Updated draft configuration for ${selectedNode.name}`,
      });
      setSaveFeedback(`Draft staged for ${selectedNode.name}.`);
      setTimeout(() => setSaveFeedback(null), 3500);
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save draft.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishLive = async () => {
    setIsSaving(true);
    setSaveFeedback(null);
    setSaveError(null);
    try {
      const dbMatch = dbSections.find((s) => s.sectionKey === selectedSectionKey);
      if (dbMatch) {
        const updated = await sectionsService.updateSection(dbMatch.id, {
          displayTitle: currentConfig.heading || dbMatch.displayTitle,
          subtitle: currentConfig.subtitle || dbMatch.subtitle,
          layoutVariant: currentConfig.layoutStyle || dbMatch.layoutVariant,
          paddingY: currentConfig.paddingY || dbMatch.paddingY,
          isEnabled: selectedNode.isVisible,
          settings: {
            ...(dbMatch.settings || {}),
            ...currentConfig,
          },
        });
        setDbSections((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      }

      await publishingService.executePublish({
        entityType: 'section',
        entityId: selectedSectionKey,
        changeSummary: `Published ${selectedNode.name} configuration live`,
        dataToPublish: {
          sectionKey: selectedSectionKey,
          config: currentConfig,
          sectionsOrder: sections.map((s) => ({ key: s.key, order: s.order, isVisible: s.isVisible })),
        },
      });

      await refreshAppearance();
      setSaveFeedback(`Published ${selectedNode.name} live to Neon DB.`);
      setTimeout(() => setSaveFeedback(null), 4000);
    } catch (err: any) {
      setSaveError(err?.message || 'Error publishing changes to server.');
    } finally {
      setIsSaving(false);
    }
  };

  // Device width classes
  const getDeviceWidth = () => {
    switch (device) {
      case 'mobile':
        return 'w-[375px] max-w-[375px]';
      case 'tablet':
        return 'w-[768px] max-w-[768px]';
      case 'laptop':
        return 'w-[1024px] max-w-[1024px]';
      case 'desktop':
      default:
        return 'w-full max-w-[1360px]';
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[#F8FAFC] select-none text-left overflow-hidden">
      
      {/* Top Studio Control Bar */}
      <div className="h-14 px-4 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-4 shrink-0 z-20">
        {/* Left: Section Indicator */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-[#315EFB] text-white flex items-center justify-center font-bold shadow-xs">
              <Wand2 size={16} />
            </div>
            <div>
              <span className="font-extrabold text-xs sm:text-sm text-[#0F172A] block leading-none">
                Visual Website Editor
              </span>
              <span className="text-[10px] text-[#64748B] font-mono mt-0.5 block">
                Editing: <strong className="text-indigo-600">{selectedNode.name}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Center: Device Breakpoint Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] border border-[#CBD5E1] rounded-2xl">
          <button
            onClick={() => setDevice('desktop')}
            className={`p-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              device === 'desktop'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
            title="Desktop Viewport (100%)"
          >
            <Monitor size={15} />
            <span className="hidden sm:inline">Desktop</span>
          </button>

          <button
            onClick={() => setDevice('laptop')}
            className={`p-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              device === 'laptop'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
            title="Laptop Viewport (1024px)"
          >
            <Laptop size={15} />
            <span className="hidden sm:inline">Laptop</span>
          </button>

          <button
            onClick={() => setDevice('tablet')}
            className={`p-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              device === 'tablet'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
            title="Tablet Viewport (768px)"
          >
            <Tablet size={15} />
            <span className="hidden sm:inline">Tablet</span>
          </button>

          <button
            onClick={() => setDevice('mobile')}
            className={`p-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              device === 'mobile'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
            title="Mobile Viewport (375px)"
          >
            <Smartphone size={15} />
            <span className="hidden sm:inline">Mobile</span>
          </button>
        </div>

        {/* Right: Save & Publish Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {saveError && (
            <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-xl border border-rose-200">
              {saveError}
            </span>
          )}
          {saveFeedback && (
            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200 animate-in fade-in flex items-center gap-1.5">
              <CheckCircle2 size={13} />
              <span>{saveFeedback}</span>
            </span>
          )}

          <button
            onClick={handleSaveDraft}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold transition-all shadow-2xs hover:border-indigo-400 cursor-pointer"
          >
            <Save size={13} className="text-indigo-600" />
            <span>Save Draft</span>
          </button>

          <button
            onClick={handlePublishLive}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-[#315EFB] to-cyan-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-extrabold transition-all shadow-sm shadow-indigo-600/25 hover:-translate-y-0.5 cursor-pointer"
          >
            <Radio size={13} />
            <span>Publish Live</span>
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Pane Switcher */}
      <div className="lg:hidden px-4 py-2 bg-white border-b border-[#E2E8F0] grid grid-cols-3 gap-1.5 shrink-0">
        {(['tree', 'preview', 'inspector'] as const).map((pane) => (
          <button
            key={pane}
            type="button"
            onClick={() => setMobilePane(pane)}
            className={`py-1.5 rounded-xl text-xs font-bold capitalize border transition-colors cursor-pointer ${
              mobilePane === pane
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
            }`}
          >
            {pane === 'tree' ? 'Sections' : pane === 'preview' ? 'Live Canvas' : 'Inspector'}
          </button>
        ))}
      </div>

      {/* 3-Pane Body: Left Tree, Center Canvas, Right Inspector */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* LEFT PANE: Structure Tree (280px) */}
        <div className={`${mobilePane === 'tree' ? 'flex' : 'hidden'} lg:flex w-full lg:w-72 bg-white border-r border-[#E2E8F0] flex-col shrink-0 z-10`}>
          <div className="p-3 border-b border-[#F1F5F9] flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-2">
              <Layers size={13} className="text-indigo-600" />
              <span>Website Tree</span>
            </span>
            <span className="text-[10px] font-mono text-[#94A3B8]">
              {sections.length} Components
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <div className="px-2 py-1.5 text-[11px] font-extrabold text-[#0F172A] uppercase tracking-wider font-mono flex items-center gap-2">
              <span>Homepage Layout</span>
            </div>

            {sections.map((sec) => {
              const isSelected = sec.key === selectedSectionKey;
              const IconComp = sec.icon;

              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSectionKey(sec.key)}
                  className={`flex items-center justify-between p-2 px-3 rounded-2xl text-xs font-semibold cursor-pointer transition-all group ${
                    isSelected
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs font-bold'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IconComp
                      size={15}
                      className={`shrink-0 ${isSelected ? 'text-indigo-600' : 'text-[#64748B]'}`}
                    />
                    <span className="truncate">{sec.name}</span>
                  </div>

                  {/* Ordering Controls & Visibility Toggle */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSection(sec.key, 'up');
                      }}
                      className="p-1 rounded text-[#94A3B8] hover:text-[#0F172A] hover:bg-white"
                      title="Move Up"
                    >
                      <ArrowUp size={11} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveSection(sec.key, 'down');
                      }}
                      className="p-1 rounded text-[#94A3B8] hover:text-[#0F172A] hover:bg-white"
                      title="Move Down"
                    >
                      <ArrowDown size={11} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-[#F1F5F9] bg-[#F8FAFC]">
            <Link
              to="/admin/sections"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center justify-between"
            >
              <span>Manage All Sections</span>
              <ChevronRight size={13} />
            </Link>
          </div>
        </div>

        {/* CENTER PANE: Live Interactive Preview Canvas */}
        <div className={`${mobilePane === 'preview' ? 'flex' : 'hidden'} lg:flex flex-1 bg-[#F1F5F9] overflow-y-auto justify-center p-4 sm:p-6`}>
          <div
            className={`transition-all duration-300 bg-white rounded-3xl border border-[#CBD5E1] shadow-2xl overflow-hidden flex flex-col ${getDeviceWidth()}`}
          >
            {/* Mock Browser Frame Header */}
            <div className="h-9 px-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="px-4 py-0.5 rounded-full bg-white border border-[#CBD5E1] text-[10px] font-mono text-[#64748B] w-64 text-center truncate">
                https://portfolio.dev#{selectedSectionKey}
              </div>
              <div className="w-8" />
            </div>

            {/* Embedded Live Section Preview Area */}
            <div className="flex-1 overflow-y-auto bg-white">
              {/* Highlight Overlay indicating currently selected section */}
              <div className="relative group">
                <div className="sticky top-0 right-0 z-30 p-2 flex justify-end pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-[11px] font-mono font-bold shadow-md">
                    Target: {selectedNode.name}
                  </span>
                </div>

                {/* Render the appropriate live component */}
                {selectedSectionKey === 'hero' && (
                  <HeroSection
                    onExploreProjects={() => {}}
                    onContactClick={() => {}}
                  />
                )}
                {selectedSectionKey === 'about' && <AboutSection />}
                {selectedSectionKey === 'quick-profile' && <QuickProfileSection />}
                {selectedSectionKey === 'skills' && <SkillsSection />}
                {selectedSectionKey === 'projects' && <ProjectsSection />}
                {selectedSectionKey === 'education' && <EducationSection />}
                {selectedSectionKey === 'experience' && <ExperienceSection />}
                {selectedSectionKey === 'achievements' && <AchievementsSection />}
                {selectedSectionKey === 'certifications' && <CertificationsSection />}
                {selectedSectionKey === 'resume' && <ResumeSection />}
                {selectedSectionKey === 'contact' && <ContactSection />}
              </div>

              {/* Render Footer preview */}
              <Footer />
            </div>
          </div>
        </div>

        {/* RIGHT PANE: Dynamic Contextual Inspector Panel (340px) */}
        <div className={`${mobilePane === 'inspector' ? 'flex' : 'hidden'} lg:flex w-full lg:w-84 bg-white border-l border-[#E2E8F0] flex-col shrink-0 z-10`}>
          
          {/* Inspector Header */}
          <div className="p-4 border-b border-[#F1F5F9] pb-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <selectedNode.icon size={15} />
              </div>
              <div>
                <span className="font-extrabold text-sm text-[#0F172A] block leading-none">
                  {selectedNode.name}
                </span>
                <span className="text-[10px] text-[#64748B] font-mono">
                  Inspector &amp; Properties
                </span>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl text-[11px] font-bold">
              <button
                onClick={() => setActiveTab('content')}
                className={`py-1 rounded-lg transition-all ${
                  activeTab === 'content' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Content
              </button>
              <button
                onClick={() => setActiveTab('layout')}
                className={`py-1 rounded-lg transition-all ${
                  activeTab === 'layout' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Layout
              </button>
              <button
                onClick={() => setActiveTab('typography')}
                className={`py-1 rounded-lg transition-all ${
                  activeTab === 'typography' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Style
              </button>
              <button
                onClick={() => setActiveTab('visibility')}
                className={`py-1 rounded-lg transition-all ${
                  activeTab === 'visibility' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Controls
              </button>
            </div>
          </div>

          {/* Tab Content Fields */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {activeTab === 'content' && (
              <div className="space-y-4">
                {selectedSectionKey === 'hero' && (
                  <>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Main Headline
                      </label>
                      <textarea
                        rows={3}
                        value={currentConfig.heading}
                        onChange={(e) => handleConfigChange('heading', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Highlighted Name
                      </label>
                      <input
                        type="text"
                        value={currentConfig.nameBadge}
                        onChange={(e) => handleConfigChange('nameBadge', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Designation / Subtitle
                      </label>
                      <input
                        type="text"
                        value={currentConfig.subtitle}
                        onChange={(e) => handleConfigChange('subtitle', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Availability Status
                      </label>
                      <input
                        type="text"
                        value={currentConfig.availability}
                        onChange={(e) => handleConfigChange('availability', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                          Primary CTA Text
                        </label>
                        <input
                          type="text"
                          value={currentConfig.primaryBtnText}
                          onChange={(e) => handleConfigChange('primaryBtnText', e.target.value)}
                          className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#64748B] mb-1">
                          Secondary CTA Text
                        </label>
                        <input
                          type="text"
                          value={currentConfig.secondaryBtnText}
                          onChange={(e) => handleConfigChange('secondaryBtnText', e.target.value)}
                          className="w-full p-2 rounded-xl border border-[#CBD5E1] text-xs"
                        />
                      </div>
                    </div>
                  </>
                )}

                {selectedSectionKey === 'about' && (
                  <>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Section Subtitle / Badge
                      </label>
                      <input
                        type="text"
                        value={currentConfig.badge}
                        onChange={(e) => handleConfigChange('badge', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Editorial Heading
                      </label>
                      <textarea
                        rows={2}
                        value={currentConfig.heading}
                        onChange={(e) => handleConfigChange('heading', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Institution / College
                      </label>
                      <input
                        type="text"
                        value={currentConfig.college}
                        onChange={(e) => handleConfigChange('college', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                      />
                    </div>
                  </>
                )}

                {selectedSectionKey === 'skills' && (
                  <>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={currentConfig.heading}
                        onChange={(e) => handleConfigChange('heading', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                      />
                    </div>
                    <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                      <span className="text-xs font-bold text-[#0F172A] block">Skills Source</span>
                      <p className="text-[11px] text-[#64748B]">
                        Reads directly from your verified skills table in Neon DB.
                      </p>
                      <Link
                        to="/admin/skills"
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors inline-flex items-center gap-1"
                      >
                        <span>Open Skills Database →</span>
                      </Link>
                    </div>
                  </>
                )}

                {selectedSectionKey === 'projects' && (
                  <>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Section Heading
                      </label>
                      <input
                        type="text"
                        value={currentConfig.heading}
                        onChange={(e) => handleConfigChange('heading', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                      />
                    </div>
                    <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                      <span className="text-xs font-bold text-[#0F172A] block">Featured Showcase Project</span>
                      <p className="text-[11px] text-[#64748B]">
                        First featured project receives the large 2-column editorial showcase.
                      </p>
                      <Link
                        to="/admin/projects"
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors inline-flex items-center gap-1"
                      >
                        <span>Manage Projects Catalog →</span>
                      </Link>
                    </div>
                  </>
                )}

                {selectedSectionKey === 'contact' && (
                  <>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Direct Email Address
                      </label>
                      <input
                        type="email"
                        value={currentConfig.email}
                        onChange={(e) => handleConfigChange('email', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1">
                        Response Time Guarantee
                      </label>
                      <input
                        type="text"
                        value={currentConfig.responseGuarantee}
                        onChange={(e) => handleConfigChange('responseGuarantee', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'layout' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Layout Variant
                  </label>
                  <select
                    value={currentConfig.layoutStyle || 'standard'}
                    onChange={(e) => handleConfigChange('layoutStyle', e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                  >
                    <option value="standard">Standard Editorial (Default)</option>
                    <option value="contained">Contained Narrow</option>
                    <option value="split_2col">2-Column Asymmetric</option>
                    <option value="grid_3col">3-Column Grid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Vertical Padding
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['py-16', 'py-24', 'py-32'].map((pad) => (
                      <button
                        key={pad}
                        type="button"
                        onClick={() => handleConfigChange('paddingY', pad)}
                        className={`p-2 rounded-xl text-xs font-mono font-bold border ${
                          currentConfig.paddingY === pad
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                            : 'bg-white border-[#E2E8F0] text-[#64748B]'
                        }`}
                      >
                        {pad}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Grid Columns (Desktop)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[2, 3, 4].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => handleConfigChange('columns', col)}
                        className={`p-2 rounded-xl text-xs font-bold border ${
                          currentConfig.columns === col
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                            : 'bg-white border-[#E2E8F0] text-[#64748B]'
                        }`}
                      >
                        {col} Columns
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'typography' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200">
                  <span className="text-xs font-bold text-indigo-900 block mb-1">
                    Inherited Typography Tokens
                  </span>
                  <p className="text-[11px] text-[#475569]">
                    Global font is currently set to{' '}
                    <strong className="text-indigo-600 font-mono">
                      {typography?.fontFamilyHeading?.split(',')[0] || 'Inter'}
                    </strong>
                    .
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Section Font Override
                  </label>
                  <select
                    value={typography?.sectionOverrides?.[selectedSectionKey]?.fontFamily || 'inherit'}
                    onChange={(e) => {
                      const val = e.target.value === 'inherit' ? undefined : e.target.value;
                      const updated = {
                        ...(typography?.sectionOverrides || {}),
                        [selectedSectionKey]: {
                          fontFamily: val,
                          fontWeight: 700,
                        },
                      };
                      appearanceService.updateTypography({ sectionOverrides: updated as any }).then(() => refreshAppearance());
                    }}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs bg-white"
                  >
                    <option value="inherit">Use Global Font (Inherited)</option>
                    <option value="Inter">Inter (Sans-Serif)</option>
                    <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                    <option value="Outfit">Outfit (Display)</option>
                    <option value="Space Grotesk">Space Grotesk (Tech)</option>
                    <option value="Fira Code">Fira Code (Monospace)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
                    Accent Color Tint
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { name: 'Indigo', color: 'bg-indigo-600' },
                      { name: 'Blue', color: 'bg-blue-600' },
                      { name: 'Emerald', color: 'bg-emerald-600' },
                      { name: 'Amber', color: 'bg-amber-500' },
                    ].map((col) => (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => handleConfigChange('glowAccent', col.name.toLowerCase())}
                        className={`p-2 rounded-xl text-[11px] font-bold border flex flex-col items-center gap-1.5 ${
                          currentConfig.glowAccent === col.name.toLowerCase()
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-[#E2E8F0] bg-white text-[#64748B]'
                        }`}
                      >
                        <span className={`w-4 h-4 rounded-full ${col.color}`} />
                        <span>{col.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'visibility' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div>
                    <span className="text-xs font-bold text-[#0F172A] block">Section Visibility</span>
                    <span className="text-[10px] text-[#64748B]">
                      Toggle display on public website
                    </span>
                  </div>
                  <button
                    onClick={() => handleToggleSectionVisibility(selectedSectionKey)}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      selectedNode.isVisible ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                        selectedNode.isVisible ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] block">
                    Responsive Breakpoint Visibility
                  </span>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-xs text-[#0F172A]">
                      <input type="checkbox" defaultChecked className="rounded text-indigo-600" />
                      <span>Visible on Mobile (&lt; 768px)</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-[#0F172A]">
                      <input type="checkbox" defaultChecked className="rounded text-indigo-600" />
                      <span>Visible on Tablet (768px - 1024px)</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-[#0F172A]">
                      <input type="checkbox" defaultChecked className="rounded text-indigo-600" />
                      <span>Visible on Desktop (&gt; 1024px)</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Quick Inspector Footer */}
          <div className="p-3 border-t border-[#F1F5F9] bg-[#F8FAFC] flex items-center justify-between">
            <span className="text-[11px] font-mono text-[#64748B]">Auto-Save: Ready</span>
            <button
              onClick={handleSaveDraft}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              Apply Section
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default VisualWebsiteEditorPage;
