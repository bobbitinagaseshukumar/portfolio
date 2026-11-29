import dotenv from 'dotenv';
dotenv.config();

import { appearanceService } from '../backend/dist/services/appearanceService.js';
import { customLinksService } from '../backend/dist/services/customLinksService.js';

async function testApi() {
  console.log('Testing Appearance Service...');
  const fonts = await appearanceService.getFontLibrary();
  console.log(`✅ Loaded ${fonts.length} fonts from library. Default: ${fonts.find(f => f.isDefault)?.family}`);

  const typo = await appearanceService.getTypographySettings();
  console.log(`✅ Typography settings: Global font = ${typo.globalFontFamily}, Heading = ${typo.fontFamilyHeading}`);

  const aiResult = await appearanceService.generateAiTypography('Generate an editorial academic developer typography system');
  console.log(`✅ AI Typography generated: ${aiResult.previewSummary.headlineFont} / ${aiResult.previewSummary.bodyFont} (${aiResult.previewSummary.readabilityScore})`);

  const activeTheme = await appearanceService.getActiveTheme();
  console.log(`✅ Active Theme: "${activeTheme.name}" (${activeTheme.slug}), status: ${activeTheme.status}`);

  const publicLinks = await customLinksService.getPublicLinks();
  console.log(`✅ Loaded ${publicLinks.length} visible public links. First: ${publicLinks[0]?.platform} -> ${publicLinks[0]?.url}`);

  const categories = await customLinksService.getCategories();
  console.log(`✅ Loaded ${categories.length} link categories.`);

  console.log('\n🎉 ALL BACKEND APIS FUNCTIONING PROPERLY!');
  process.exit(0);
}

testApi().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
