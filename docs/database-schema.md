# Database Schema & Data Dictionary

## 1. Domain Catalog

The portfolio schema is organized into 10 logical domain groups across 36 normalized tables.

---

### A. Admin & Authorization Domain
- `admin_roles`: Defines roles (`super_admin`, `editor`, `viewer`).
- `admin_role_permissions`: Granular resource-action permissions mapped to roles.
- `admin_profiles`: Executive administrator records with email, role reference, and status.
- `admin_sessions`: Active cryptographic session token hashes with expiration timestamps.
- `admin_audit_logs`: Immutable trail of administrative actions (`action`, `resource_type`, `resource_id`, `details` JSONB).

### B. Profile Domain
- `profiles`: Core identity for Naga Seshu Kumar (B.Tech CSM 2029, 9.2 CGPA at Vignan Lara Institute).
- `profile_social_links`: Social platform links (GitHub, LinkedIn, Email).
- `profile_contact_details`: Direct communication channels.
- `profile_statistics`: High-level metrics and numerical highlights.
- `profile_settings`: Feature toggles (hire badge, default theme, custom styling).

### C. Education Domain
- `education`: Academic records (Degree, institution, dates, CGPA: 9.2).
- `education_achievements`: Specific semester and collegiate distinctions.
- `education_documents`: Degree transcripts and verification files.

### D. Skills Domain
- `skill_categories`: Groupings (Languages, Frontend, Backend, Databases, Creative 3D Tech).
- `skills`: Named technologies with icons, levels, and display weights.
- `skill_proficiency`: Years of experience, verified assessments, and self-ratings.
- `skill_related_projects`: Junction connecting skills to case studies.

### E. Projects Domain
- `technologies`: Normalized technology stack entities with brand colors.
- `project_categories`: Creative Engineering vs. Full-Stack Web.
- `projects`: Full case study records with slugs, statuses, and repository URLs.
- `project_technologies`: Junction assigning multiple technologies to projects.
- `project_images`: Media showcase screenshots and cover art.
- `project_links`: Live deployment, GitHub, and case study links.
- `project_features`: Key engineering breakthroughs per project.

### F. Experience & Learning Domain
- `experiences`: Professional and open-source engagements.
- `learning_journey`: Educational phases and milestones.
- `learning_topics`: Specific competencies mastered in each phase.
- `learning_resources`: Documentation, books, and courses studied.

### G. Achievements & Certifications Domain
- `certification_organizations`: Issuing entities and accreditation bodies.
- `certifications`: Technical credentials with verification links.
- `achievements`: Honors, hackathon awards, and academic prizes.
- `achievement_media`: Badges, awards, and certificate media.

### H. Resume & Documents Domain
- `document_categories`: Categories for technical papers, certifications, and resumes.
- `resume_versions`: Historical versions with active resume designation.
- `documents`: Stored document metadata and storage references.
- `document_access_logs`: Download audit trail.

### I. Contact Domain
- `contact_message_status`: Status definitions (unread, read, replied, archived).
- `contact_messages`: Inbound messages with visitor details and IP metadata.
- `contact_settings`: Notification preferences and hourly rate limits.

### J. Website Configuration & Publishing Domain
- `site_settings`: Global metadata, active theme (`emerald`), and 3D engine settings.
- `site_sections`: Section registry with order and visibility flags.
- `site_navigation`: Navigation links.
- `site_content`: Key-value CMS elements for dynamic copy.
- `media_assets`: Uploaded assets registry with MIME types and sizes.
- `content_versions`: Audit snapshots of previous records.
- `publishing_history`: Deployment releases and version tags.
