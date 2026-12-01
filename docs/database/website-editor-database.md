# Visual Website Editor Database Architecture (Neon PostgreSQL)

## 1. Overview & Non-Destructive Integration

The Visual Website Editor persistence layer runs directly on **Neon PostgreSQL** without Supabase Database, Auth, or Storage dependencies. Existing portfolio tables (`pages`, `sections`, `page_sections`, `section_configurations`, `site_themes`, `font_library`, `navigation_menus`, `navigation_items`, `profile_social_links`, `media_assets`, `content_drafts`, `content_revisions`, `publishing_history`) were preserved intact and extended cleanly via additive migration:

- Migration script: [`database/migrations/20261201_website_editor_persistence.sql`](../../database/migrations/20261201_website_editor_persistence.sql)
- Runtime schema verifier: [`backend/src/database/websiteEditorSchema.ts`](../../backend/src/database/websiteEditorSchema.ts) (invoked non-blockingly in `initDatabaseSchemas()`)

---

## 2. Tables & Schema Reference

### 2.1 Existing Reused & Extended Tables

| Table | Role | Key Extensions Added |
|---|---|---|
| `public.pages` | Dynamic page definitions (`home`, `projects`, `engine-test`) | Reused as parent page FK target (`page_id`) |
| `public.sections` | Master registry of page sections (`header`, `hero`, `about`, `quick-profile`, `skills`, `projects`, `education`, `experience`, `achievements`, `certifications`, `resume`, `contact`, `footer`) | `category VARCHAR(50)`, `icon_key VARCHAR(50)`, `is_core BOOLEAN` |
| `public.page_sections` | Maps ordered sections onto pages (`page_id`, `section_id`, `display_order`, `is_visible`) | Seeded missing `header`, `quick-profile`, `footer` cleanly |
| `public.section_configurations` | Layout variant, alignment, padding, and settings per section | `draft_settings JSONB`, `draft_layout_variant`, `draft_background_type`, `draft_alignment`, `draft_padding_y`, `custom_css JSONB` |
| `public.media_assets` | Uploaded images, icons, cropped assets, and media metadata | `alt_text`, `file_extension`, `section_context`, `file_data_url TEXT` + `/api/v1/media/:id/file` persistent streaming URL |
| `public.site_themes` | Saved website color & theme presets | Referenced by `website_design_settings.active_theme_id` |
| `public.font_library` | Curated & custom typography choices | Consumed by Style Inspector font selector |
| `public.navigation_items` | Header & footer navigation links | Included in published snapshots |
| `public.profile_social_links` | Coding judge & social profile links | Included in published snapshots |
| `public.content_drafts` / `public.publishing_history` | Legacy/module draft staging & release records | Updated alongside new editor APIs in `publishingController.ts` |

### 2.2 New Normalized Tables

#### `public.section_content`
Stores granular per-section editorial fields while isolating uncommitted drafts from the live site.
- `id UUID PRIMARY KEY`
- `section_id UUID NOT NULL UNIQUE REFERENCES public.sections(id) ON DELETE CASCADE`
- `section_key VARCHAR(80) NOT NULL UNIQUE`
- `draft_fields JSONB NOT NULL DEFAULT '{}'` (headlines, subtitles, CTAs, emails, media URLs)
- `published_fields JSONB NOT NULL DEFAULT '{}'` (active public values only)
- `media_asset_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL`
- `updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL`
- `draft_updated_at TIMESTAMPTZ`, `published_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`

#### `public.website_design_settings`
Stores global page design tokens cleanly separated between draft and published states.
- `id UUID PRIMARY KEY`
- `page_id UUID NOT NULL UNIQUE REFERENCES public.pages(id) ON DELETE CASCADE`
- `active_theme_id UUID REFERENCES public.site_themes(id) ON DELETE SET NULL`
- `draft_config JSONB NOT NULL` (`canvasBackground`, `headingColor`, `bodyTextColor`, `primaryColor`, `secondaryColor`, `accentColor`, `highlightColor`, `borderRadius`, `containerMaxWidth`, `sectionSpacingY`, `fontHeading`, `fontBody`, `fontMono`, `shadowDepth`)
- `published_config JSONB NOT NULL`
- `updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL`
- `draft_updated_at TIMESTAMPTZ`, `published_at TIMESTAMPTZ`

#### `public.website_revisions`
Stores Save Draft and Auto-Save checkpoints per page without altering live traffic.
- `id UUID PRIMARY KEY`
- `page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE`
- `revision_number INTEGER NOT NULL`
- `snapshot_json JSONB NOT NULL`
- `change_summary TEXT`, `is_autosave BOOLEAN`, `created_by UUID`, `created_at TIMESTAMPTZ`

#### `public.website_publish_versions`
Stores immutable point-in-time live website snapshots enabling instant atomic rollback.
- `id UUID PRIMARY KEY`
- `page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE`
- `version_number INTEGER NOT NULL`
- `version_tag VARCHAR(60) NOT NULL` (`v1.0.0`, `v1.0.1`, ...)
- `snapshot_json JSONB NOT NULL` (full ordered `sections`, `design`, `navigation`, `socialLinks`, `page`)
- `is_current BOOLEAN NOT NULL DEFAULT false` (`UNIQUE(page_id, version_number)`)
- `change_summary TEXT`, `published_by UUID`, `published_at TIMESTAMPTZ`

#### `public.website_change_logs`
Records every draft save, live publish, rollback, and media upload event.
- `id UUID PRIMARY KEY`
- `page_id UUID REFERENCES public.pages(id) ON DELETE CASCADE`
- `entity_type VARCHAR(60)`, `entity_key VARCHAR(120)`, `action VARCHAR(60)` (`draft_saved`, `published`, `rolled_back`, `media_uploaded`), `summary TEXT`, `diff_json JSONB`, `actor_id UUID`, `created_at TIMESTAMPTZ`

---

## 3. Relationships Summary

```
public.pages (id)
 ├──< public.page_sections (page_id, section_id) >── public.sections (id)
 │                                                     ├──1:1── public.section_configurations (section_id)
 │                                                     └──1:1── public.section_content (section_id) >── public.media_assets (id)
 ├──1:1── public.website_design_settings (page_id) >── public.site_themes (id)
 ├──< public.website_revisions (page_id)
 ├──< public.website_publish_versions (page_id, is_current)
 └──< public.website_change_logs (page_id)
```

---

## 4. Indexing Strategy

- `idx_section_content_key` on `section_content(section_key)` and `idx_section_content_media` on `section_content(media_asset_id)`
- `idx_website_design_page` on `website_design_settings(page_id)`
- `idx_website_revisions_page_created` on `website_revisions(page_id, created_at DESC)`
- `idx_website_publish_versions_current` on `website_publish_versions(page_id, is_current, version_number DESC)`
- `idx_website_change_logs_created` on `website_change_logs(created_at DESC)`
- `idx_media_assets_created_at` on `media_assets(created_at DESC)`
