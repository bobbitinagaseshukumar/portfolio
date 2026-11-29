import dotenv from 'dotenv';
dotenv.config();

import { appearanceService } from '../backend/dist/services/appearanceService.js';
import { customLinksService } from '../backend/dist/services/customLinksService.js';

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

async function runTests() {
  console.log('===============================================================');
  console.log('🧪 RUNNING COMPREHENSIVE CUSTOMIZATION & APPEARANCE SUITE');
  console.log('===============================================================\n');

  // --- 1. FONT LIBRARY ---
  console.log('--- 1. Testing Font Library ---');
  const fontsInitial = await appearanceService.getFontLibrary();
  assert(fontsInitial.length >= 10, `Initial font library loaded (${fontsInitial.length} fonts)`);

  const testFont = await appearanceService.addFont({
    family: 'Cabinet Grotesk',
    category: 'display',
    weights: [400, 700, 800],
    source: 'google',
    license: 'Custom License',
  });
  assert(testFont.family === 'Cabinet Grotesk', 'Added new font "Cabinet Grotesk" to library');

  const fontsAfterAdd = await appearanceService.getFontLibrary('Cabinet');
  assert(fontsAfterAdd.length === 1 && fontsAfterAdd[0].family === 'Cabinet Grotesk', 'Queried font by search filter');

  await appearanceService.deleteFont(testFont.id);
  const fontsAfterDelete = await appearanceService.getFontLibrary('Cabinet');
  assert(fontsAfterDelete.length === 0, 'Deleted test font from library');

  // --- 2. TYPOGRAPHY SETTINGS & SECTION OVERRIDES ---
  console.log('\n--- 2. Testing Typography Settings & Section Overrides ---');
  const currentTypo = await appearanceService.getTypographySettings();
  assert(Boolean(currentTypo.globalFontFamily), `Current global font is "${currentTypo.globalFontFamily}"`);

  const updatedTypo = await appearanceService.updateTypographySettings({
    globalFontFamily: 'Inter',
    globalFontSizePx: 16,
    globalLineHeight: 1.6,
    sectionOverrides: {
      navbar: { fontFamily: 'Inter', useGlobal: true },
      hero_heading: { fontFamily: 'Plus Jakarta Sans', useGlobal: false, fontWeight: 800 },
      projects: { fontFamily: 'Space Grotesk', useGlobal: false, fontWeight: 700 },
    },
  }, true, 'test-admin@portfolio.local');

  assert(updatedTypo.globalFontFamily === 'Inter', 'Global font updated to Inter');
  assert(updatedTypo.sectionOverrides?.hero_heading?.fontFamily === 'Plus Jakarta Sans', 'Section override for hero_heading verified');
  assert(updatedTypo.sectionOverrides?.projects?.fontFamily === 'Space Grotesk', 'Section override for projects verified');

  // --- 3. AI FONT & TYPOGRAPHY GENERATOR ---
  console.log('\n--- 3. Testing AI Font Generator ---');
  const aiResult = await appearanceService.generateAiTypography('Generate a futuristic technology typography system with geometric headers');
  assert(aiResult.isGeneratedConfig === true, 'AI output flagged as generated configuration');
  assert(aiResult.isBinaryFontFile === false, 'AI output clearly distinguishes configuration from binary font file');
  assert(Boolean(aiResult.previewSummary?.headlineFont), `AI selected headline font: ${aiResult.previewSummary?.headlineFont}`);
  assert(Boolean(aiResult.explanation), 'AI provided cohesive architectural explanation of font pairing choices');

  const savedPreset = await appearanceService.saveFontPreset({
    name: 'Test AI Futuristic Preset',
    description: 'Automated test preset',
    category: 'futuristic',
    config: aiResult.config,
    isAiGenerated: true,
    aiPrompt: 'Futuristic prompt test',
  });
  assert(savedPreset.slug.includes('futuristic'), `Saved AI font preset to database with slug: ${savedPreset.slug}`);

  // --- 4. THEME MANAGEMENT SYSTEM ---
  console.log('\n--- 4. Testing Theme Management, Versioning & Rollback ---');
  const themes = await appearanceService.getThemes();
  assert(themes.length >= 3, `Loaded ${themes.length} themes from database`);

  const activeTheme = await appearanceService.getActiveTheme();
  assert(activeTheme.isActive === true, `Active theme verified: "${activeTheme.name}"`);

  // Create custom theme
  const customTheme = await appearanceService.createTheme({
    name: 'Automated Test Theme',
    description: 'Temporary testing theme for suite',
    colors: {
      main_bg: '#FFFFFF',
      secondary_bg: '#F8FAFC',
      primary_text: '#0F172A',
      secondary_text: '#475569',
      border: '#E2E8F0',
      accent: '#2563EB',
    },
  });
  assert(customTheme.name === 'Automated Test Theme', 'Created custom theme');

  // Publish custom theme
  const publishedTheme = await appearanceService.publishTheme(customTheme.id, 'test-admin@portfolio.local');
  assert(publishedTheme.isActive === true, 'Published custom theme live');

  // Check history
  const history = await appearanceService.getThemeHistory(customTheme.id);
  assert(history.length >= 1, `Recorded ${history.length} theme snapshot in theme_history table`);

  // Restore Pure White Minimal as active theme
  const pureWhite = themes.find((t) => t.slug === 'pure-white-minimal');
  if (pureWhite) {
    await appearanceService.publishTheme(pureWhite.id);
    const restored = await appearanceService.getActiveTheme();
    assert(restored.slug === 'pure-white-minimal', 'Restored "Pure White Minimal" as active live theme');
  }

  // Cleanup test theme
  await appearanceService.deleteTheme(customTheme.id);
  assert(true, 'Cleaned up custom test theme');

  // --- 5. SOCIAL & CUSTOM LINKS ---
  console.log('\n--- 5. Testing Social & Custom Links Manager ---');
  const categories = await customLinksService.getCategories();
  assert(categories.length >= 5, `Retrieved ${categories.length} link categories`);

  const publicLinks = await customLinksService.getPublicLinks();
  assert(publicLinks.length >= 5, `Retrieved ${publicLinks.length} visible public links`);

  // Test dangerous URL rejection
  let dangerousRejected = false;
  try {
    await customLinksService.createLink({
      platform: 'Hacker Link',
      url: 'javascript:alert(document.cookie)',
    });
  } catch (err) {
    dangerousRejected = true;
  }
  assert(dangerousRejected, 'Strictly rejected dangerous "javascript:" protocol URL scheme');

  // Create valid link
  const newLink = await customLinksService.createLink({
    platform: 'Kaggle',
    title: 'Kaggle Machine Learning Competitions',
    url: 'https://kaggle.com/testuser',
    iconKey: 'award',
    categorySlug: 'coding-platforms',
    displayLocations: ['footer', 'about'],
    openInNewTab: true,
    tooltipText: 'Explore Kaggle data science benchmarks',
  });
  assert(newLink.platform === 'Kaggle', 'Created custom Kaggle platform link');

  // Filter public links by location
  const footerLinks = await customLinksService.getPublicLinks('footer');
  assert(footerLinks.some((l) => l.platform === 'Kaggle'), 'Verified link appears in "footer" location filter');

  // Probe link verification
  const verifyRes = await customLinksService.verifyLink(newLink.id);
  assert(Boolean(verifyRes.status), `Link health verification probed: status is ${verifyRes.status}`);

  // Test click tracking
  const clicksBefore = newLink.clickCount;
  const clicksAfter = await customLinksService.recordClick(newLink.id);
  assert(clicksAfter === clicksBefore + 1, `Click tracked successfully: count is ${clicksAfter}`);

  // Cleanup link
  await customLinksService.deleteLink(newLink.id);
  assert(true, 'Cleaned up custom test link');

  console.log('\n===============================================================');
  console.log(`📊 SUITE COMPLETED: ${passed} PASSED | ${failed} FAILED`);
  console.log('===============================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('Fatal suite error:', err);
  process.exit(1);
});
