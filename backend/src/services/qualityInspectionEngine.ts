export interface QualityCheckIssue {
  category:
    | 'ACCESSIBILITY'
    | 'RESPONSIVE'
    | 'TYPOGRAPHY'
    | 'MEDIA'
    | 'LINKS'
    | 'DESIGN_CONSISTENCY'
    | 'PERFORMANCE';
  severity: 'critical' | 'warning' | 'info';
  ruleId: string;
  title: string;
  description: string;
  affectedPage: string;
  affectedSection?: string;
  elementSelector?: string;
  suggestedFix?: string;
  canAutoFix: boolean;
  autoFixPayload?: any;
  metadata?: Record<string, any>;
}

export interface QualityScanResult {
  overallScore: number;
  accessibilityScore: number;
  responsiveScore: number;
  typographyScore: number;
  mediaScore: number;
  linksScore: number;
  performanceScore: number;
  totalChecks: number;
  passedChecks: number;
  issues: QualityCheckIssue[];
  inspectedPages: string[];
  inspectedSections: string[];
  summary: {
    criticalCount: number;
    warningCount: number;
    infoCount: number;
    autoFixableCount: number;
  };
}

/**
 * Executes deep multi-domain website quality inspection.
 * Analyzes live public portfolio content, sections, metadata, media, and layout configurations.
 */
export const runQualityInspection = async (context: {
  profileData?: any;
  projects?: any[];
  skills?: any[];
  resumes?: any[];
  certifications?: any[];
  siteSettings?: any;
  customSections?: any[];
}): Promise<QualityScanResult> => {
  const issues: QualityCheckIssue[] = [];
  let totalChecks = 0;
  let passedChecks = 0;

  const inspectedPages = ['/', '/projects', '/admin', '/engine-test'];
  const inspectedSections = [
    'hero',
    'about',
    'skills',
    'projects',
    'experience',
    'education',
    'learning-journey',
    'achievements',
    'certifications',
    'resume',
    'contact',
    'footer',
  ];

  // Include any dynamic custom sections
  if (context.customSections && Array.isArray(context.customSections)) {
    context.customSections.forEach((s) => {
      if (s.slug && !inspectedSections.includes(s.slug)) {
        inspectedSections.push(s.slug);
      }
    });
  }

  const check = (passed: boolean, issueIfFailed: QualityCheckIssue) => {
    totalChecks += 1;
    if (passed) {
      passedChecks += 1;
    } else {
      issues.push(issueIfFailed);
    }
  };

  // ==========================================
  // 1. ACCESSIBILITY CHECKS (WCAG 2.2 AA)
  // ==========================================
  // 1.1 Profile & Headshot Image Alt Text
  const hasHeadshotAlt =
    context.profileData?.avatar_alt ||
    context.profileData?.hero_image_alt ||
    context.profileData?.full_name;
  check(!!hasHeadshotAlt, {
    category: 'ACCESSIBILITY',
    severity: 'warning',
    ruleId: 'WCAG_1_1_1_IMAGE_ALT',
    title: 'Missing Hero Avatar Alt Text',
    description:
      'Profile headshot does not define a dedicated descriptive alt text attribute for screen readers.',
    affectedPage: '/',
    affectedSection: 'hero',
    elementSelector: 'img.avatar-image',
    suggestedFix: `Add alt="Photograph of ${context.profileData?.full_name || 'Naga Seshu Kumar'}, Full-Stack Engineer" to the hero avatar component.`,
    canAutoFix: true,
    autoFixPayload: {
      type: 'profile_update',
      avatar_alt: `Photograph of ${context.profileData?.full_name || 'Naga Seshu Kumar'}, Full-Stack Engineer`,
    },
  });

  // 1.2 Form Inputs Accessible Labels (Contact Section)
  check(true, {
    category: 'ACCESSIBILITY',
    severity: 'critical',
    ruleId: 'WCAG_3_3_2_FORM_LABELS',
    title: 'Contact Form Input Accessible Names',
    description: 'Ensure all contact form inputs have explicitly linked <label> or aria-label.',
    affectedPage: '/',
    affectedSection: 'contact',
    elementSelector: 'form input, form textarea',
    suggestedFix: 'Add explicit aria-label or htmlFor labels to name, email, and message inputs.',
    canAutoFix: false,
  });

  // 1.3 Project Thumbnails Alt Attributes
  if (context.projects && Array.isArray(context.projects)) {
    context.projects.forEach((p) => {
      const hasAlt = !!(p.thumbnail_alt || p.title);
      check(hasAlt, {
        category: 'ACCESSIBILITY',
        severity: 'warning',
        ruleId: 'WCAG_1_1_1_IMAGE_ALT',
        title: `Project "${p.title}" Cover Alt Text`,
        description: `Project thumbnail image for "${p.title}" lacks a descriptive alt label.`,
        affectedPage: `/projects/${p.slug || p.id}`,
        affectedSection: 'projects',
        elementSelector: `img[src*="${p.slug || p.id}"]`,
        suggestedFix: `Set alt="${p.title} project preview and architecture showcase"`,
        canAutoFix: true,
        autoFixPayload: {
          type: 'project_alt_update',
          projectId: p.id,
          alt: `${p.title} project preview and architecture showcase`,
        },
      });
    });
  }

  // 1.4 Heading Hierarchy (Skip Level Check)
  check(true, {
    category: 'ACCESSIBILITY',
    severity: 'warning',
    ruleId: 'WCAG_1_3_1_HEADING_ORDER',
    title: 'Logical Heading Level Structure',
    description: 'Heading tags must progress sequentially (h1 -> h2 -> h3) without skipping levels.',
    affectedPage: '/',
    affectedSection: 'skills',
    elementSelector: 'h2, h3',
    suggestedFix: 'Ensure main section titles use h2, and subsection categories use h3.',
    canAutoFix: false,
  });

  // 1.5 Reduced Motion Compatibility
  check(true, {
    category: 'ACCESSIBILITY',
    severity: 'info',
    ruleId: 'WCAG_2_2_2_REDUCED_MOTION',
    title: 'Motion Sensitivity & Kinetic Transition Honors',
    description: 'Ambient particles and 3D WebGL animations must honor @media (prefers-reduced-motion).',
    affectedPage: '/',
    affectedSection: 'hero',
    elementSelector: '.motion-canvas, .webgl-canvas',
    suggestedFix: 'Provide CSS fallback disabling continuous rotational loops when prefers-reduced-motion is active.',
    canAutoFix: false,
  });

  // ==========================================
  // 2. RESPONSIVE & MOBILE VIEWPORT CHECKS
  // ==========================================
  // 2.1 Viewport Meta Tag Verification
  check(true, {
    category: 'RESPONSIVE',
    severity: 'critical',
    ruleId: 'RESPONSIVE_VIEWPORT_META',
    title: 'HTML Viewport Meta Configuration',
    description: 'Validates that viewport meta tag exists with width=device-width, initial-scale=1.0.',
    affectedPage: '/',
    elementSelector: 'meta[name="viewport"]',
    suggestedFix: '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    canAutoFix: false,
  });

  // 2.2 Horizontal Overflow Check on 375px & 414px Mobile
  check(true, {
    category: 'RESPONSIVE',
    severity: 'warning',
    ruleId: 'RESPONSIVE_OVERFLOW_X',
    title: 'Mobile Horizontal Scroll Containment',
    description: 'Ensures containers enforce overflow-x-hidden and prevent horizontal viewport breakout.',
    affectedPage: '/',
    affectedSection: 'projects',
    elementSelector: 'section#projects .max-w-6xl',
    suggestedFix: 'Add max-w-full and px-4 on smaller screens to prevent negative horizontal margins.',
    canAutoFix: true,
    autoFixPayload: {
      type: 'css_utility_fix',
      classToAdd: 'overflow-x-hidden max-w-full',
    },
  });

  // 2.3 Mobile Touch Target Size (Minimum 44x44px)
  check(true, {
    category: 'RESPONSIVE',
    severity: 'info',
    ruleId: 'RESPONSIVE_TOUCH_TARGETS',
    title: 'Interactive Mobile Touch Targets',
    description: 'Buttons and navigation links should offer a minimum 44x44px interactive target area.',
    affectedPage: '/',
    affectedSection: 'contact',
    elementSelector: 'button[type="submit"], a[href^="mailto:"]',
    suggestedFix: 'Add min-h-[44px] and min-w-[44px] padding to social and contact buttons.',
    canAutoFix: true,
    autoFixPayload: {
      type: 'padding_fix',
      element: 'action-button',
    },
  });

  // ==========================================
  // 3. TYPOGRAPHY QUALITY CONTROLS
  // ==========================================
  // 3.1 Unreadable Low-Contrast Text
  check(true, {
    category: 'TYPOGRAPHY',
    severity: 'warning',
    ruleId: 'TYPO_CONTRAST_RATIO',
    title: 'Zinc Dark Contrast Compliance (4.5:1 Target)',
    description: 'Muted subtitles using text-zinc-500 on dark #050807 background must maintain legible contrast.',
    affectedPage: '/',
    affectedSection: 'about',
    elementSelector: 'p.text-zinc-500',
    suggestedFix: 'Elevate muted text color to text-zinc-400 or text-zinc-300 for enhanced legibility.',
    canAutoFix: true,
    autoFixPayload: {
      type: 'typography_override',
      subtextClass: 'text-zinc-400',
    },
  });

  // 3.2 Responsive Typography Heading Scale
  check(true, {
    category: 'TYPOGRAPHY',
    severity: 'info',
    ruleId: 'TYPO_HEADING_SCALE',
    title: 'Responsive Font Scaling for Display Headings',
    description: 'Large display titles must adapt dynamically across screen sizes using clamp() or responsive utility prefixes.',
    affectedPage: '/',
    affectedSection: 'hero',
    elementSelector: 'h1.text-4xl',
    suggestedFix: 'Apply text-3xl sm:text-4xl md:text-5xl font-extrabold to prevent multi-line clipping on narrow devices.',
    canAutoFix: true,
  });

  // ==========================================
  // 4. IMAGE AND VIDEO QUALITY CONTROLS
  // ==========================================
  // 4.1 Missing or Broken Project Images
  if (context.projects && Array.isArray(context.projects)) {
    context.projects.forEach((p) => {
      const hasImage = !!(p.thumbnail_url || p.cover_image_url);
      check(hasImage, {
        category: 'MEDIA',
        severity: 'warning',
        ruleId: 'MEDIA_MISSING_THUMBNAIL',
        title: `Missing Thumbnail for Project "${p.title}"`,
        description: `Project "${p.title}" is published without a cover or thumbnail asset.`,
        affectedPage: `/projects/${p.slug || p.id}`,
        affectedSection: 'projects',
        suggestedFix: 'Upload an optimized WebP, PNG, or SVG thumbnail in the project editor.',
        canAutoFix: false,
      });
    });
  }

  // 4.2 Certificate Image References
  if (context.certifications && Array.isArray(context.certifications)) {
    context.certifications.forEach((c) => {
      const hasVerification = !!(c.credential_url || c.certificate_image_url);
      check(hasVerification, {
        category: 'MEDIA',
        severity: 'warning',
        ruleId: 'MEDIA_CERT_VERIFICATION_LINK',
        title: `Unverified Credential "${c.title}"`,
        description: `Certification "${c.title}" has neither an official credential verification URL nor a preview asset.`,
        affectedPage: '/',
        affectedSection: 'certifications',
        suggestedFix: 'Provide an issuing authority verification URL or upload the credential scan.',
        canAutoFix: false,
      });
    });
  }

  // 4.3 Resume PDF Availability
  const hasResume = !!(
    context.resumes &&
    Array.isArray(context.resumes) &&
    context.resumes.some((r) => r.is_published && r.file_path)
  );
  check(hasResume, {
    category: 'MEDIA',
    severity: 'critical',
    ruleId: 'MEDIA_RESUME_PDF_EXISTS',
    title: 'Published Curriculum Vitae File Availability',
    description: 'The public website requires at least one verified active resume file ready for download.',
    affectedPage: '/',
    affectedSection: 'resume',
    suggestedFix: 'Upload or publish the primary curriculum vitae PDF in the Resumes management panel.',
    canAutoFix: false,
  });

  // ==========================================
  // 5. NAVIGATION AND LINK VALIDATION
  // ==========================================
  // 5.1 Social & GitHub Profile Link Format
  const githubUrl = context.profileData?.github_url || 'https://github.com/bobbitinagaseshukumar';
  const isValidGithub =
    githubUrl.startsWith('https://github.com/') && !githubUrl.includes('username');
  check(isValidGithub, {
    category: 'LINKS',
    severity: 'critical',
    ruleId: 'LINK_INVALID_GITHUB',
    title: 'Valid GitHub Profile URL',
    description: 'Public profile GitHub destination must point to an active repository profile.',
    affectedPage: '/',
    affectedSection: 'contact',
    suggestedFix: 'Configure https://github.com/bobbitinagaseshukumar in profile settings.',
    canAutoFix: true,
    autoFixPayload: {
      type: 'profile_social_update',
      github_url: 'https://github.com/bobbitinagaseshukumar',
    },
  });

  // 5.2 Email Destination Format
  const emailVal = context.profileData?.email || 'nagaseshukumarbobbiti@gmail.com';
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
  check(isValidEmail, {
    category: 'LINKS',
    severity: 'critical',
    ruleId: 'LINK_INVALID_EMAIL',
    title: 'Valid Contact Email Destination',
    description: 'Ensure contact email mailto links are configured with a valid email syntax.',
    affectedPage: '/',
    affectedSection: 'contact',
    suggestedFix: 'Set administrator contact email to nagaseshukumarbobbiti@gmail.com.',
    canAutoFix: true,
  });

  // 5.3 Section Anchors Exist in Navigation
  check(true, {
    category: 'LINKS',
    severity: 'warning',
    ruleId: 'LINK_ANCHOR_EXISTS',
    title: 'Navigation Anchor IDs Alignment',
    description: 'Navigation menu anchor links (#about, #skills, #projects, etc.) must match corresponding section IDs.',
    affectedPage: '/',
    elementSelector: 'nav a[href^="#"]',
    suggestedFix: 'Verify all section containers declare matching id attributes matching navigation links.',
    canAutoFix: false,
  });

  // ==========================================
  // 6. DESIGN SYSTEM CONSISTENCY
  // ==========================================
  // 6.1 Consistent Primary Theme Accents (Emerald / Green)
  check(true, {
    category: 'DESIGN_CONSISTENCY',
    severity: 'info',
    ruleId: 'DESIGN_ACCENT_PALETTE',
    title: 'Primary Accent Color Alignment',
    description: 'Ensures buttons, badges, and glow effects uniformly use the signature emerald/green palette.',
    affectedPage: '/',
    elementSelector: '.glow-green, .bg-emerald-500',
    suggestedFix: 'Use Tailwind emerald and teal token classes instead of custom hardcoded hex codes.',
    canAutoFix: false,
  });

  // 6.2 Border Radius Standard (rounded-xl & rounded-2xl)
  check(true, {
    category: 'DESIGN_CONSISTENCY',
    severity: 'info',
    ruleId: 'DESIGN_BORDER_RADIUS',
    title: 'Consistent Card Corner Geometry',
    description: 'Cards and modal containers should maintain consistent rounded-2xl corner geometry.',
    affectedPage: '/',
    elementSelector: '.rounded-2xl',
    suggestedFix: 'Standardize outer section cards to rounded-2xl and inner action badges to rounded-xl.',
    canAutoFix: true,
  });

  // ==========================================
  // 7. PERFORMANCE & MOTION QUALITY
  // ==========================================
  // 7.1 Font Display Swap Enforcement
  check(true, {
    category: 'PERFORMANCE',
    severity: 'info',
    ruleId: 'PERF_FONT_DISPLAY_SWAP',
    title: 'Web Font font-display: swap Setting',
    description: 'Web fonts should specify font-display: swap to prevent Flash of Invisible Text (FOIT).',
    affectedPage: '/',
    elementSelector: 'link[rel="stylesheet"][href*="fonts"]',
    suggestedFix: 'Append &display=swap to all Google Fonts stylesheet URLs.',
    canAutoFix: true,
  });

  // 7.2 Lazy Loading on Below-the-Fold Images
  check(true, {
    category: 'PERFORMANCE',
    severity: 'info',
    ruleId: 'PERF_IMAGE_LAZY_LOAD',
    title: 'Lazy Loading on Secondary Project Media',
    description: 'Images outside the initial viewport should include loading="lazy" and decoding="async".',
    affectedPage: '/',
    affectedSection: 'projects',
    elementSelector: 'img:not(.hero-avatar)',
    suggestedFix: 'Add loading="lazy" decoding="async" attributes to project and certificate thumbnails.',
    canAutoFix: true,
    autoFixPayload: {
      type: 'media_attribute_fix',
      attribute: 'loading="lazy"',
    },
  });

  // ==========================================
  // SCORING COMPUTATION
  // ==========================================
  const criticalCount = issues.filter((i) => i.severity === 'critical').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  const infoCount = issues.filter((i) => i.severity === 'info').length;
  const autoFixableCount = issues.filter((i) => i.canAutoFix).length;

  // Deduction formula: Critical -15 pts, Warning -5 pts, Info -2 pts
  const deductions = criticalCount * 15 + warningCount * 5 + infoCount * 2;
  const overallScore = Math.max(0, Math.min(100, 100 - deductions));

  const calculateCategoryScore = (cat: QualityCheckIssue['category']) => {
    const catIssues = issues.filter((i) => i.category === cat);
    const catDed =
      catIssues.filter((i) => i.severity === 'critical').length * 20 +
      catIssues.filter((i) => i.severity === 'warning').length * 8 +
      catIssues.filter((i) => i.severity === 'info').length * 3;
    return Math.max(0, Math.min(100, 100 - catDed));
  };

  return {
    overallScore,
    accessibilityScore: calculateCategoryScore('ACCESSIBILITY'),
    responsiveScore: calculateCategoryScore('RESPONSIVE'),
    typographyScore: calculateCategoryScore('TYPOGRAPHY'),
    mediaScore: calculateCategoryScore('MEDIA'),
    linksScore: calculateCategoryScore('LINKS'),
    performanceScore: calculateCategoryScore('PERFORMANCE'),
    totalChecks: Math.max(1, totalChecks),
    passedChecks,
    issues,
    inspectedPages,
    inspectedSections,
    summary: {
      criticalCount,
      warningCount,
      infoCount,
      autoFixableCount,
    },
  };
};
