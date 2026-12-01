# Visual Website Editor — Data Flow & Lifecycle Architecture

## 1. Core Design Principles

1. **Strict Draft / Live Separation**: Saving a draft writes exclusively to `section_content.draft_fields`, `section_configurations.draft_settings` (`draft_*` columns), `website_design_settings.draft_config`, `website_revisions`, and `website_change_logs`. Public `/` NEVER reads draft columns.
2. **Real Transactional Publishing**: Publishing Live executes a single PostgreSQL `BEGIN ... COMMIT` transaction promoting draft state into `published_fields`, `settings`, `sections`, `page_sections`, `published_config`, creating an immutable snapshot in `website_publish_versions`, setting `is_current = true`, and invalidating the API response cache.
3. **Origin-Safe Real-Time Preview**: The Visual Website Editor embeds the real public portfolio inside an interactive `<iframe src="/?preview=draft" />` and exchanges typed `window.postMessage` events validated with `event.origin === window.location.origin`.

---

## 2. End-to-End Lifecycle Flows

### 2.1 Admin Visual Editor Bootstrap (`GET /api/v1/admin/editor/state`)
1. Authenticated Admin loads `/admin/website-editor`.
2. `websiteEditorService.getAdminEditorState('home')` queries:
   - `pages` (`slug = 'home'`)
   - Ordered `sections` joined with `page_sections`, `section_configurations` (`draft_*` merged over published), and `section_content` (`draft_fields` merged over `published_fields`)
   - `website_design_settings` (`draft_config` & `published_config`)
   - `site_themes`, `font_library`, `navigation_items`, `profile_social_links`
   - `website_publish_versions` (latest 25 releases) & `website_change_logs` (latest 30 actions)
3. UI populates the **Left Website Tree**, **Right Inspector**, and sends `PORTFOLIO_EDITOR_DRAFT_SYNC` into the **Middle Live Website Preview** iframe once `PORTFOLIO_PREVIEW_READY` fires.

### 2.2 Live Interactive Preview & Bidirectional Sync (`postMessage`)
- **Inspector/Tree -> Preview**: Editing any headline, font, color, spacing, layout, section order, or visibility toggle sends `{ type: 'PORTFOLIO_EDITOR_DRAFT_SYNC', sections, design, selectedSectionKey }` immediately to `iframe.contentWindow`. `SiteConfigContext` inside `?preview=draft` applies those changes live in memory with zero DB round-trip latency.
- **Section Scroll Sync**: Selecting a section in the Left Tree sends `{ type: 'PORTFOLIO_EDITOR_SELECT_SECTION', sectionKey, scroll: true }`, smoothly scrolling the preview viewport to `#header`, `#hero` ... `#outro`.
- **Preview -> Inspector**: Clicking any section block wrapped in `PreviewSectionFrame` inside the preview sends `{ type: 'PORTFOLIO_PREVIEW_SECTION_CLICKED', sectionKey }` back to the parent Visual Editor, highlighting that node in the Left Tree and switching the Right Inspector cleanly.

### 2.3 Media Upload Persistence (`POST /api/v1/admin/media/upload`)
1. Admin uploads and optionally crops an image inside `UniversalUploadField` / `InteractiveCropModal`.
2. `VisualEditorInspector` sends `{ fileName, fileData, mimeType, width, height, altText, sectionContext }` to `POST /api/v1/admin/media/upload`.
3. Backend validates MIME type and size, persists metadata + binary payload into `public.media_assets`, logs `media_uploaded` in `website_change_logs`, and returns persistent URL `/api/v1/media/:id/file` (streamed via `GET /api/v1/media/:id/file` with `Cache-Control: public, max-age=31536000, immutable`).

### 2.4 Save Draft (`POST /api/v1/admin/editor/draft`)
1. Admin clicks **Save Draft** or **Stage Section Draft**.
2. Backend validates URLs, emails, and section rules, then executes a PostgreSQL transaction:
   - Merges updated `draft_fields` into `section_content`
   - Merges updated `draft_settings`, `draft_layout_variant`, `draft_alignment`, `draft_padding_y` into `section_configurations`
   - Merges `draft_config` into `website_design_settings`
   - Appends a checkpoint row in `website_revisions` and `website_change_logs`
3. Live public `/api/v1/site/published` remains 100% untouched. On API failure, HTTP `4xx/5xx` returns cleanly and the Editor displays an explicit error banner without discarding local edits.

### 2.5 Publish Live (`POST /api/v1/admin/editor/publish`)
1. Admin clicks **Publish Live**.
2. Backend validates every section (ensuring at least 1 section remains visible and URLs use safe schemes), then executes an atomic transaction:
   - Updates `sections.is_enabled`, `display_title`, `subtitle`
   - Shifts conflicting `page_sections.display_order` safely and writes new ordered `page_sections` positions and `is_visible` flags
   - Promotes `draft_fields` -> `published_fields` in `section_content`
   - Promotes `draft_settings` -> `settings` in `section_configurations`
   - Promotes `draft_config` -> `published_config` in `website_design_settings`
   - Marks previous `website_publish_versions` (`is_current = false`) and inserts next incremented version (`v1.0.N`, `is_current = true`)
   - Appends entries to `publishing_history` and `website_change_logs`
3. Clears the in-memory `publishedCache` immediately. Public `/` reloads the newly published snapshot via `GET /api/v1/site/published`.

### 2.6 Rollback (`POST /api/v1/admin/editor/rollback/:versionId`)
1. Admin opens **Versions** drawer and clicks **Restore v1.0.x Live**.
2. Backend runs an atomic transaction reading `snapshot_json` from `website_publish_versions`, marks that version `is_current = true`, restores `section_content`, `section_configurations`, `sections`, and `website_design_settings` from the immutable snapshot, clears `publishedCache`, and writes `rolled_back` to `website_change_logs`.

---

## 3. Public Website Rendering (`GET /api/v1/site/published`)

1. Public visitors landing on `/` trigger `SiteConfigProvider` in [`frontend/src/context/SiteConfigContext.tsx`](../../frontend/src/context/SiteConfigContext.tsx).
2. `SiteConfigProvider` fetches `GET /api/v1/site/published?slug=home`, sets CSS design tokens (`--site-bg`, `--site-primary`, etc.), loads active Google Fonts, and provides ordered `sections` + `design`.
3. `PortfolioMain` in [`frontend/src/App.tsx`](../../frontend/src/App.tsx) filters out hidden sections (`isVisible === false`) and renders `Navbar`, all visible content sections in exact `displayOrder` (plus custom added sections), and `Footer`, passing section overrides via `resolveSectionConfig()`.
