import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Supabase Client Setup
const supabaseUrl = process.env.SUPABASE_URL || 'https://hwxfrbxpbvpsuzdhlbtn.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh3eGZyYnhwYnZwc3V6ZGhsdG4iLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczODk1MDAwMCwiZXhwIjoyMDU0NTI2MDAwfQ.placeholder';
export const supabase = createClient(supabaseUrl, supabaseKey);

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Naga Seshu Kumar Portfolio API'
  });
});

// Public Portfolio Initial Data (Static fallback if Supabase table is empty or unpopulated)
const DEFAULT_PROFILE = {
  name: 'Naga Seshu Kumar',
  role: 'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  tagline: 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  about: 'I am a passionate Computer Science and Machine Learning student at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Driven by curiosity, I build scalable web applications, explore modern full-stack architectures, and solve challenging programming problems.',
  location: 'Andhra Pradesh, India',
  email: 'nagaseshukumarbobbiti@gmail.com',
  github: 'https://github.com/bobbitinagaseshukumar',
  linkedin: 'https://linkedin.com',
  cgpa: '9.2',
  graduationYear: '2029',
  college: 'Vignan Lara Institute of Technology & Science',
  degree: 'B.Tech — CSM (Computer Science & Machine Learning)'
};

const DEFAULT_SKILLS = [
  { name: 'Python', category: 'Languages', proficiency: 90, icon: 'code' },
  { name: 'Java', category: 'Languages', proficiency: 85, icon: 'coffee' },
  { name: 'JavaScript', category: 'Languages', proficiency: 90, icon: 'file-code' },
  { name: 'HTML & CSS', category: 'Frontend', proficiency: 95, icon: 'layout' },
  { name: 'React', category: 'Frontend', proficiency: 88, icon: 'layers' },
  { name: 'Node.js', category: 'Backend', proficiency: 82, icon: 'server' },
  { name: 'SQL', category: 'Database', proficiency: 85, icon: 'database' },
  { name: 'Git & GitHub', category: 'Tools', proficiency: 90, icon: 'git-branch' },
  { name: 'Machine Learning Basics', category: 'AI/ML', proficiency: 80, icon: 'cpu' },
  { name: 'Three.js / 3D Web', category: 'Creative Tech', proficiency: 82, icon: 'box' }
];

const DEFAULT_EDUCATION = [
  {
    institution: 'Vignan Lara Institute of Technology & Science',
    degree: 'B.Tech in Computer Science and Machine Learning (CSM)',
    year: '2025 - 2029 (Expected)',
    score: 'CGPA: 9.2',
    description: 'Specializing in Machine Learning algorithms, Data Structures, Modern Web Architecture, and Software Engineering principles.'
  }
];

// Profile Endpoints
app.get('/api/profile', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('profile').select('*').limit(1).single();
    if (error || !data) {
      return res.json(DEFAULT_PROFILE);
    }
    res.json(data);
  } catch {
    res.json(DEFAULT_PROFILE);
  }
});

// Skills Endpoints
app.get('/api/skills', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('skills').select('*').order('created_at', { ascending: true });
    if (error || !data || data.length === 0) {
      return res.json(DEFAULT_SKILLS);
    }
    res.json(data);
  } catch {
    res.json(DEFAULT_SKILLS);
  }
});

// Projects Endpoints
app.get('/api/projects', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error || !data) {
      return res.json([]);
    }
    res.json(data);
  } catch {
    res.json([]);
  }
});

// Education Endpoints
app.get('/api/education', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('education').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) {
      return res.json(DEFAULT_EDUCATION);
    }
    res.json(data);
  } catch {
    res.json(DEFAULT_EDUCATION);
  }
});

// Contact Inquiries
app.post('/api/contact', async (req: Request, res: Response) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }

  try {
    const { data, error } = await supabase.from('messages').insert([
      { name, email, message, created_at: new Date().toISOString() }
    ]);
    if (error) {
      // In case messages table does not exist yet, log and respond success gracefully
      console.warn('Supabase message insert note:', error.message);
    }
    return res.json({ success: true, message: 'Message sent successfully!' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to record message' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
