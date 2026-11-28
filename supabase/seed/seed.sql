-- Verified seed data for Naga Seshu Kumar Portfolio

INSERT INTO public.profile (
  name, email, college, degree, cgpa, graduation_year, github
)
SELECT
  'Naga Seshu Kumar',
  'nagaseshukumarbobbiti@gmail.com',
  'Vignan Lara Institute of Technology & Science',
  'B.Tech — CSM (Computer Science & Machine Learning)',
  '9.2',
  '2029',
  'https://github.com/bobbitinagaseshukumar'
WHERE NOT EXISTS (SELECT 1 FROM public.profile);

-- Verified initial education record
INSERT INTO public.education (institution, degree, year, score, description)
SELECT
  'Vignan Lara Institute of Technology & Science',
  'B.Tech in Computer Science and Machine Learning (CSM)',
  '2025 - 2029',
  'CGPA: 9.2',
  'Specializing in Data Structures, Machine Learning algorithms, Modern Web Architecture, and Scalable Software Systems.'
WHERE NOT EXISTS (SELECT 1 FROM public.education);
