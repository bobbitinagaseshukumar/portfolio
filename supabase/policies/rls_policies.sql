-- Row Level Security (RLS) policies for Supabase PostgreSQL

ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public profile read" ON public.profile FOR SELECT USING (true);
CREATE POLICY "Public skills read" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Public projects read" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public education read" ON public.education FOR SELECT USING (true);

-- Public insert access for contact form
CREATE POLICY "Public message insert" ON public.messages FOR INSERT WITH CHECK (true);

-- Authenticated admin full access
CREATE POLICY "Admin profile update" ON public.profile FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin skills all" ON public.skills FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin projects all" ON public.projects FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin education all" ON public.education FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin messages all" ON public.messages FOR ALL TO authenticated USING (true);
