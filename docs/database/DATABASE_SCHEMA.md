# Database Schema & Data Dictionary

## 1. Overview
The database uses Supabase Managed PostgreSQL. Access is secured using PostgreSQL Row-Level Security (RLS) policies.

## 2. Tables Schema

### `public.profile`
Stores verified personal details and developer identity:
- `id` (UUID, Primary Key)
- `name` (TEXT): Naga Seshu Kumar
- `role` (TEXT): Future Full-Stack Software Engineer & AI/ML Enthusiast
- `college` (TEXT): Vignan Lara Institute of Technology & Science
- `degree` (TEXT): B.Tech — CSM (Computer Science & Machine Learning)
- `cgpa` (TEXT): 9.2
- `graduation_year` (TEXT): 2029
- `github` (TEXT): https://github.com/bobbitinagaseshukumar
- `tagline` (TEXT): Personal philosophy and mission

### `public.skills`
Inventory of programming languages, frameworks, and developer tools.

### `public.projects`
Portfolio case studies with repository URLs and live deployment links.

### `public.education`
Academic history and institutional records.

### `public.messages`
Inbound visitor inquiries submitted through the contact form.

## 3. Row-Level Security (RLS) Principles
- Public anonymous users are granted `SELECT` access on public profile, skills, education, and project tables.
- Public anonymous users are granted `INSERT` access on the messages table (enabling form submissions).
- `UPDATE`, `DELETE`, and administrative operations require authenticated Supabase session tokens.
