# Database Relationships & Referential Integrity

## 1. Foreign Key Structure & Deletion Semantics

| Parent Table | Child Table | Foreign Key Column | On Delete Action |
|---|---|---|---|
| `admin_roles` | `admin_role_permissions` | `role_id` | `CASCADE` |
| `admin_roles` | `admin_profiles` | `role_id` | `RESTRICT` |
| `admin_profiles` | `admin_sessions` | `admin_id` | `CASCADE` |
| `admin_profiles` | `admin_audit_logs` | `admin_id` | `SET NULL` |
| `profiles` | `profile_social_links` | `profile_id` | `CASCADE` |
| `profiles` | `profile_contact_details` | `profile_id` | `CASCADE` |
| `profiles` | `profile_statistics` | `profile_id` | `CASCADE` |
| `profiles` | `profile_settings` | `profile_id` | `CASCADE` |
| `profiles` | `education` | `profile_id` | `CASCADE` |
| `education` | `education_achievements` | `education_id` | `CASCADE` |
| `education` | `education_documents` | `education_id` | `CASCADE` |
| `skill_categories` | `skills` | `category_id` | `SET NULL` |
| `skills` | `skill_proficiency` | `skill_id` | `CASCADE` |
| `skills` | `skill_related_projects` | `skill_id` | `CASCADE` |
| `profiles` | `projects` | `profile_id` | `CASCADE` |
| `project_categories` | `projects` | `category_id` | `SET NULL` |
| `projects` | `project_technologies` | `project_id` | `CASCADE` |
| `technologies` | `project_technologies` | `technology_id` | `CASCADE` |
| `projects` | `project_images` | `project_id` | `CASCADE` |
| `projects` | `project_links` | `project_id` | `CASCADE` |
| `projects` | `project_features` | `project_id` | `CASCADE` |
| `profiles` | `experiences` | `profile_id` | `CASCADE` |
| `profiles` | `learning_journey` | `profile_id` | `CASCADE` |
| `learning_journey` | `learning_topics` | `journey_id` | `CASCADE` |
| `learning_topics` | `learning_resources` | `topic_id` | `CASCADE` |
| `certification_organizations` | `certifications` | `organization_id` | `SET NULL` |
| `profiles` | `achievements` | `profile_id` | `CASCADE` |
| `achievements` | `achievement_media` | `achievement_id` | `CASCADE` |
| `profiles` | `resume_versions` | `profile_id` | `CASCADE` |
| `document_categories` | `documents` | `category_id` | `SET NULL` |
| `documents` | `document_access_logs` | `document_id` | `CASCADE` |
| `site_sections` | `site_content` | `section_id` | `CASCADE` |
| `admin_profiles` | `media_assets` | `uploaded_by` | `SET NULL` |

---

## 2. Unique Constraints & Indexes

1. **Slugs & Codes:**
   - `admin_roles.slug` (UNIQUE)
   - `skill_categories.slug` (UNIQUE)
   - `technologies.slug` (UNIQUE)
   - `project_categories.slug` (UNIQUE)
   - `projects.slug` (UNIQUE)
   - `site_sections.section_key` (UNIQUE)
   - `site_content.content_key` (UNIQUE)
2. **Junction Uniqueness:**
   - `admin_role_permissions(role_id, permission_key)`
   - `project_technologies(project_id, technology_id)`
   - `skill_related_projects(skill_id, project_id)`
