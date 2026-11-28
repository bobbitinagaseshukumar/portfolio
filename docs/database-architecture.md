# Database Architecture & System Design

## 1. Architectural Overview

The portfolio uses **Supabase Managed PostgreSQL** as the single source of truth for persistent data. It is architected for enterprise-grade scalability, strict data normalization, zero-trust security via Row Level Security (RLS), and zero-loss offline resiliency.

```mermaid
erDiagram
    ADMIN_ROLES ||--o{ ADMIN_ROLE_PERMISSIONS : defines
    ADMIN_ROLES ||--o{ ADMIN_PROFILES : assigns
    ADMIN_PROFILES ||--o{ ADMIN_SESSIONS : maintains
    ADMIN_PROFILES ||--o{ ADMIN_AUDIT_LOGS : records
    ADMIN_PROFILES ||--o{ CONTENT_VERSIONS : tracks

    PROFILES ||--o{ PROFILE_SOCIAL_LINKS : owns
    PROFILES ||--o{ PROFILE_CONTACT_DETAILS : owns
    PROFILES ||--o{ PROFILE_STATISTICS : owns
    PROFILES ||--o{ PROFILE_SETTINGS : configures
    PROFILES ||--o{ EDUCATION : records
    PROFILES ||--o{ EXPERIENCES : details
    PROFILES ||--o{ ACHIEVEMENTS : earns
    PROFILES ||--o{ RESUME_VERSIONS : publishes
    PROFILES ||--o{ PROJECTS : builds

    EDUCATION ||--o{ EDUCATION_ACHIEVEMENTS : awards
    EDUCATION ||--o{ EDUCATION_DOCUMENTS : verifies

    SKILL_CATEGORIES ||--o{ SKILLS : groups
    SKILLS ||--o| SKILL_PROFICIENCY : quantifies
    SKILLS ||--o{ SKILL_RELATED_PROJECTS : tags
    PROJECTS ||--o{ SKILL_RELATED_PROJECTS : implements

    PROJECT_CATEGORIES ||--o{ PROJECTS : categorizes
    PROJECTS ||--o{ PROJECT_TECHNOLOGIES : uses
    TECHNOLOGIES ||--o{ PROJECT_TECHNOLOGIES : referenced_by
    PROJECTS ||--o{ PROJECT_IMAGES : showcases
    PROJECTS ||--o{ PROJECT_LINKS : points_to
    PROJECTS ||--o{ PROJECT_FEATURES : details

    LEARNING_JOURNEY ||--o{ LEARNING_TOPICS : divides
    LEARNING_TOPICS ||--o{ LEARNING_RESOURCES : studies

    CERTIFICATION_ORGANIZATIONS ||--o{ CERTIFICATIONS : issues
    ACHIEVEMENTS ||--o{ ACHIEVEMENT_MEDIA : proves

    DOCUMENT_CATEGORIES ||--o{ DOCUMENTS : classifies
    DOCUMENTS ||--o{ DOCUMENT_ACCESS_LOGS : audits

    SITE_SECTIONS ||--o{ SITE_CONTENT : contains
```

---

## 2. Security Separation: Public vs. Service Role

- **Public Anonymous Access:** Uses `SUPABASE_ANON_KEY`. Enforced by PostgreSQL RLS. Restricted to reading rows with `is_published = true` or `status = 'published'`, and inserting contact messages.
- **Backend Admin Access:** Uses `SUPABASE_SERVICE_ROLE_KEY`. Strictly kept on the server environment. Never shared with the client browser or included in frontend bundles. Bypasses RLS to perform administrative operations, audit logging, and content publishing.

---

## 3. Data Integrity & Constraints

- **Primary Keys:** Every table uses standard `UUID` (`gen_random_uuid()`).
- **Timestamps:** Automated triggers (`trigger_set_timestamp()`) update `updated_at` on every row modification.
- **Publishing Lifecycle:** Multi-stage content publishing (`draft`, `published`, `archived`, `hidden`).
- **Validation Checks:** Range check constraints (e.g. `cgpa BETWEEN 0.00 AND 10.00`, `percentage BETWEEN 0 AND 100`, email string patterns).
