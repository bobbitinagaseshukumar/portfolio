import dotenv from 'dotenv';
dotenv.config();

import { appearanceService } from '../backend/dist/services/appearanceService.js';
import { customLinksService } from '../backend/dist/services/customLinksService.js';
import { settingsService } from '../backend/dist/services/settingsService.js';
import { navigationService } from '../backend/dist/services/navigationService.js';
import { sectionsService } from '../backend/dist/services/sectionsService.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

async function runMasterSuite() {
  console.log('========================================================================');
  console.log('🌟 RUNNING MASTER PORTFOLIO CUSTOMIZATION & APPEARANCE SUITE');
  console.log('========================================================================\n');

  // --- 1. FONT LIBRARY ---
  console.log('--- 1. Testing Font Library ---');
  const fonts = await appearanceService.getFontLibrary();
  assert(fonts.length >= 10, `Font library loaded (${fonts.length} fonts available)`);

  const testFont = await appearanceService.addFont({
    family: 'General Sans',
    category: 'sans-serif',
    weights: [400, 500, 600, 700],
    source: 'local',
    license: 'Custom Font License',
  });
  assert(testFont.family === 'General Sans', 'Added new font "General Sans" to library');

  const filtered = await appearanceService.getFontLibrary('General Sans');
  assert(filtered.length === 1 && filtered[0].family === 'General Sans', 'Queried font library with search filter');

  await appearanceService.deleteFont(testFont.id);
  const deletedCheck = await appearanceService.getFontLibrary('General Sans');
  assert(deletedCheck.length === 0, 'Deleted test font from library');

  // --- 2. GLOBAL & SECTION TYPOGRAPHY ---
  console.log('\n--- 2. Testing Global & Section-by-Section Typography ---');
  const currentTypo = await appearanceService.getTypographySettings();
  assert(Boolean(currentTypo.globalFontFamily), `Global font family verified: "${currentTypo.globalFontFamily}"`);

  const updatedTypo = await appearanceService.updateTypographySettings(
    {
      globalFontFamily: 'Inter',
      globalFontSizePx: 16,
      globalLineHeight: 1.6,
      headingFontWeight: 700,
      sectionOverrides: {
        navbar: { fontFamily: 'Inter', useGlobal: true },
        hero_heading: { fontFamily: 'Plus Jakarta Sans', useGlobal: false, fontWeight: 800 },
        projects: { fontFamily: 'Space Grotesk', useGlobal: false, fontWeight: 700 },
        contact: { fontFamily: 'Outfit', useGlobal: false, fontWeight: 600 },
      },
    },
    true,
    'admin@portfolio.local'
  );
  assert(updatedTypo.globalFontFamily === 'Inter', 'Global font applied as Inter');
  assert(updatedTypo.sectionOverrides?.hero_heading?.fontFamily === 'Plus Jakarta Sans', 'Section override for "hero_heading" verified');
  assert(updatedTypo.sectionOverrides?.projects?.fontFamily === 'Space Grotesk', 'Section override for "projects" verified');
  assert(updatedTypo.sectionOverrides?.contact?.fontFamily === 'Outfit', 'Section override for "contact" verified');

  // --- 3. AI FONT & TYPOGRAPHY GENERATOR ---
  console.log('\n--- 3. Testing AI Font & Typography Generator ---');
  const aiResult = await appearanceService.generateAiTypography('Generate an ultra-clean minimalist typography system with high legibility');
  assert(aiResult.isGeneratedConfig === true, 'AI output flagged as generated configuration');
  assert(aiResult.isBinaryFontFile === false, 'AI clearly distinguishes typography configuration from binary font file');
  assert(Boolean(aiResult.previewSummary?.headlineFont), `AI selected headline font: ${aiResult.previewSummary?.headlineFont}`);
  assert(Boolean(aiResult.previewSummary?.bodyFont), `AI selected body font: ${aiResult.previewSummary?.bodyFont}`);

  const aiPreset = await appearanceService.saveFontPreset({
    name: 'Master Test AI Preset',
    description: 'Automated test typography preset',
    category: 'minimal',
    config: aiResult.config,
    isAiGenerated: true,
    aiPrompt: 'Minimalist typography instruction',
  });
  assert(aiPreset.slug.includes('master-test'), `Saved AI font preset with slug: ${aiPreset.slug}`);

  // --- 4. THEME MANAGEMENT & ROLLBACK ---
  console.log('\n--- 4. Testing Theme Management & Rollback ---');
  const themes = await appearanceService.getThemes();
  assert(themes.length >= 3, `Retrieved ${themes.length} themes from database`);

  const activeTheme = await appearanceService.getActiveTheme();
  assert(activeTheme.isActive === true, `Active theme is: "${activeTheme.name}"`);

  const customTheme = await appearanceService.createTheme({
    name: 'Master Suite Test Theme',
    description: 'Temporary testing theme for master suite verification',
    colors: {
      main_bg: '#FFFFFF',
      secondary_bg: '#F8FAFC',
      primary_text: '#0F172A',
      secondary_text: '#475569',
      border: '#E2E8F0',
      accent: '#2563EB',
    },
  });
  assert(customTheme.name === 'Master Suite Test Theme', 'Created custom theme');

  const published = await appearanceService.publishTheme(customTheme.id, 'admin@portfolio.local');
  assert(published.isActive === true, 'Published custom theme as live portfolio theme');

  const history = await appearanceService.getThemeHistory(customTheme.id);
  assert(history.length >= 1, `Snapshot recorded in theme_history table (${history.length} snapshots)`);

  // Restore Pure White Minimal
  const pureWhite = themes.find((t) => t.slug === 'pure-white-minimal');
  if (pureWhite) {
    await appearanceService.publishTheme(pureWhite.id);
    const restored = await appearanceService.getActiveTheme();
    assert(restored.slug === 'pure-white-minimal', 'Restored "Pure White Minimal" as active live theme');
  }
  await appearanceService.deleteTheme(customTheme.id);
  assert(true, 'Cleaned up custom test theme');

  // --- 5. SOCIAL & CUSTOM LINKS MANAGER ---
  console.log('\n--- 5. Testing Social & Custom Links Manager ---');
  const categories = await customLinksService.getCategories();
  assert(categories.length >= 8, `Loaded ${categories.length} custom link categories`);

  const publicLinks = await customLinksService.getPublicLinks();
  assert(publicLinks.length >= 5, `Loaded ${publicLinks.length} visible public links`);

  // Security test: rejection of dangerous URL protocols
  let dangerousBlocked = false;
  try {
    await customLinksService.createLink({
      platform: 'Exploit Link',
      url: 'javascript:alert(document.cookie)',
    });
  } catch {
    dangerousBlocked = true;
  }
  assert(dangerousBlocked, 'Strictly rejected malicious "javascript:" protocol URL');

  // Create valid link
  const testLink = await customLinksService.createLink({
    platform: 'Kaggle',
    title: 'Kaggle Grandmaster Portfolio',
    url: 'https://kaggle.com/testmaster',
    iconKey: 'award',
    categorySlug: 'coding-platforms',
    displayLocations: ['footer', 'about'],
    openInNewTab: true,
    tooltipText: 'View competitive ML ranking',
  });
  assert(testLink.platform === 'Kaggle', 'Created custom link for "Kaggle"');

  const footerLinks = await customLinksService.getPublicLinks('footer');
  assert(footerLinks.some((l) => l.platform === 'Kaggle'), 'Verified link appears in "footer" location');

  const verified = await customLinksService.verifyLink(testLink.id);
  assert(Boolean(verified.status), `Probed link health status: ${verified.status}`);

  const clickCount = await customLinksService.recordClick(testLink.id);
  assert(clickCount === 1, `Recorded privacy-safe click telemetry: count is ${clickCount}`);

  await customLinksService.deleteLink(testLink.id);
  assert(true, 'Cleaned up custom test link');

  // --- 6. GLOBAL WEBSITE & SEO SETTINGS ---
  console.log('\n--- 6. Testing Global Website & SEO Settings ---');
  const settings = await settingsService.getSettings();
  assert(Boolean(settings.siteTitle), `Retrieved website settings: "${settings.siteTitle}"`);
  assert(Boolean(settings.browserTitle), `Browser title configured: "${settings.browserTitle}"`);
  assert(Boolean(settings.defaultSeoDescription), 'SEO meta description present');

  const updatedSettings = await settingsService.updateSettings({
    siteTitle: 'Naga Seshu Kumar Portfolio',
    browserTitle: 'Naga Seshu Kumar | Full Stack Engineer & AI/ML Enthusiast',
    accessibilitySettings: {
      fontSizeScale: 100,
      reducedMotion: false,
      highContrast: false,
      visibleFocusRing: true,
    },
  }, 'admin@portfolio.local');
  assert(updatedSettings.siteTitle === 'Naga Seshu Kumar Portfolio', 'Updated and persisted global website settings');
  assert(updatedSettings.accessibilitySettings.visibleFocusRing === true, 'Accessibility focus ring setting verified');

  // --- 7. NAVIGATION MENU MANAGER ---
  console.log('\n--- 7. Testing Navigation Menu Manager ---');
  const navItems = await navigationService.getAllNavItems();
  assert(navItems.length >= 6, `Retrieved ${navItems.length} navigation menu items`);

  const testNav = await navigationService.createNavItem({
    label: 'Test Certs',
    url: '#certifications',
    displayOrder: 99,
    isVisible: true,
    badgeText: 'New',
  });
  assert(testNav.label === 'Test Certs', 'Created new navigation item');

  await navigationService.updateNavItem(testNav.id, { label: 'Updated Certs', isVisible: false });
  const updatedNav = await navigationService.getAllNavItems();
  const foundNav = updatedNav.find((n) => n.id === testNav.id);
  assert(foundNav?.label === 'Updated Certs' && foundNav.isVisible === false, 'Updated navigation item properties and visibility');

  await navigationService.deleteNavItem(testNav.id);
  assert(true, 'Cleaned up test navigation item');

  // --- 8. PAGE & SECTION ARCHITECTURE ---
  console.log('\n--- 8. Testing Page & Section Architecture ---');
  const sections = await sectionsService.getAllSections();
  assert(sections.length >= 10, `Loaded ${sections.length} website sections from database`);

  const customSec = await sectionsService.createSection({
    sectionKey: `open_source_lab_${Date.now()}`,
    name: 'Open Source Lab',
    displayTitle: 'Open Source Engineering & Research',
    subtitle: 'NPM libraries, Python packages, and AI datasets',
    layoutVariant: 'default',
    backgroundType: 'white',
    paddingY: '96px',
    isEnabled: true,
  });
  assert(customSec.name === 'Open Source Lab', 'Created new portfolio section');

  await sectionsService.toggleEnabled(customSec.id, false);
  const reloadedSecs = await sectionsService.getAllSections();
  const reloadedItem = reloadedSecs.find((s) => s.id === customSec.id);
  assert(reloadedItem?.isEnabled === false, 'Toggled section visibility to false');

  await sectionsService.deleteSection(customSec.id);
  assert(true, 'Cleaned up custom test section');

  console.log('\n========================================================================');
  console.log(`📊 MASTER SUITE COMPLETED: ${passed} PASSED | ${failed} FAILED`);
  console.log('========================================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runMasterSuite().catch((err) => {
  console.error('Fatal master suite error:', err);
  process.exit(1);
});
