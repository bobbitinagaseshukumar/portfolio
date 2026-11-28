import React, { useState, useEffect } from 'react';
import {
  Shield,
  User,
  GraduationCap,
  Code,
  FolderGit2,
  Mail,
  Sliders,
  LogOut,
  Save,
  Plus,
  Trash2,
  CheckCircle,
  Eye,
  Lock,
  Palette,
  Database,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { Admin3DBackground } from './Admin3DBackground';
import { DatabaseService, type ProfileRecord } from '../lib/supabase';

interface AdminPortalProps {
  onClose: () => void;
  onOpenEngineTest?: () => void;
}

type AdminTheme = 'emerald' | 'cyan' | 'violet';

export const AdminPortal: React.FC<AdminPortalProps> = ({ onClose, onOpenEngineTest }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<
    'profile' | 'education' | 'skills' | 'projects' | 'messages' | 'cinematic' | 'database'
  >('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [dbNotice, setDbNotice] = useState('');
  const [theme, setTheme] = useState<AdminTheme>('emerald');

  // Profile State - Naga Seshu Kumar (B.Tech CSM 2029, CGPA 9.2)
  const [profile, setProfile] = useState<ProfileRecord>({
    name: 'Naga Seshu Kumar',
    email: 'nagaseshukumarbobbiti@gmail.com',
    college: 'Vignan Lara Institute of Technology & Science',
    degree: 'B.Tech — CSM (Computer Science & Machine Learning)',
    cgpa: '9.2',
    graduationYear: '2029',
    tagline: 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
    github: 'https://github.com/bobbitinagaseshukumar',
  });

  // Skills State
  const [skills, setSkills] = useState([
    { id: '1', name: 'Python', category: 'Programming Languages', level: 'Advanced' },
    { id: '2', name: 'Java', category: 'Programming Languages', level: 'DSA & OOP' },
    { id: '3', name: 'JavaScript', category: 'Programming Languages', level: 'ES6+ Async' },
    { id: '4', name: 'React', category: 'Frontend', level: 'Modern Hooks' },
    { id: '5', name: 'Node.js', category: 'Backend', level: 'REST APIs' },
    { id: '6', name: 'SQL & PostgreSQL', category: 'Database', level: 'Relational' },
    { id: '7', name: 'Three.js / WebGL', category: 'Creative Tech', level: '3D Graphics' },
  ]);
  const [newSkill, setNewSkill] = useState({ name: '', category: 'Programming Languages', level: 'Intermediate' });

  // Projects State
  const [projects, setProjects] = useState([
    {
      id: '1',
      title: 'Real-Time 3D Hulk Cinematic Portfolio',
      description: 'Full-screen 3D WebGL ground smash intro with procedural physics debris and camera trauma.',
      githubUrl: 'https://github.com/bobbitinagaseshukumar/portfolio',
      category: 'Creative Engineering',
    },
    {
      id: '2',
      title: 'Full-Stack Developer CMS & Admin Portal',
      description: 'Multi-tier content management system with Supabase backend and interactive 3D effects.',
      githubUrl: 'https://github.com/bobbitinagaseshukumar',
      category: 'Full-Stack Web',
    },
  ]);
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    githubUrl: '',
    category: 'Full-Stack Web',
  });

  // Messages State
  const [messages, setMessages] = useState<any[]>([]);

  // Cinematic 3D Settings State
  const [cinematicSettings, setCinematicSettings] = useState({
    autoPlayIntro: true,
    shakeIntensity: 100,
    debrisDensity: 'High (120 rocks)',
    audioEnabledByDefault: true,
  });

  // Load persisted state & verify auth
  useEffect(() => {
    const auth = sessionStorage.getItem('portfolio_admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }

    const savedTheme = localStorage.getItem('portfolio_admin_theme') as AdminTheme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    }

    // Load from database service
    DatabaseService.loadProfile().then((data) => {
      if (data) {
        setProfile((prev) => ({ ...prev, ...data }));
      }
    });

    const savedSkills = localStorage.getItem('portfolio_admin_skills');
    if (savedSkills) {
      try {
        setSkills(JSON.parse(savedSkills));
      } catch {}
    }

    const savedProjects = localStorage.getItem('portfolio_admin_projects');
    if (savedProjects) {
      try {
        setProjects(JSON.parse(savedProjects));
      } catch {}
    }

    const savedMsgs = localStorage.getItem('portfolio_messages');
    if (savedMsgs) {
      try {
        setMessages(JSON.parse(savedMsgs));
      } catch {}
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === '2029' || passcode.toLowerCase() === 'seshukumar' || passcode === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('portfolio_admin_auth', 'true');
      setAuthError('');
    } else {
      setAuthError('Invalid passcode. Use your graduation year (2029) or admin password.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('portfolio_admin_auth');
  };

  const handleSaveAll = async () => {
    await DatabaseService.saveProfile(profile);
    await DatabaseService.saveSkills(skills);
    await DatabaseService.saveProjects(projects);
    localStorage.setItem('portfolio_admin_settings', JSON.stringify(cinematicSettings));
    localStorage.setItem('portfolio_admin_theme', theme);

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleClearDatabase = async () => {
    if (window.confirm('Are you sure you want to remove previous database contents and start freshly with clean verified data?')) {
      const res = await DatabaseService.clearDatabaseAndReset();
      setDbNotice(res.message);
      // Reload fresh default data
      setSkills([
        { id: '1', name: 'Python', category: 'Programming Languages', level: 'Advanced' },
        { id: '2', name: 'Java', category: 'Programming Languages', level: 'DSA & OOP' },
        { id: '3', name: 'JavaScript', category: 'Programming Languages', level: 'ES6+ Async' },
        { id: '4', name: 'React', category: 'Frontend', level: 'Modern Hooks' },
        { id: '5', name: 'Node.js', category: 'Backend', level: 'REST APIs' },
        { id: '6', name: 'SQL & PostgreSQL', category: 'Database', level: 'Relational' },
        { id: '7', name: 'Three.js / WebGL', category: 'Creative Tech', level: '3D Graphics' },
      ]);
      setMessages([]);
      setTimeout(() => setDbNotice(''), 5000);
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.name) return;
    setSkills([...skills, { ...newSkill, id: Date.now().toString() }]);
    setNewSkill({ name: '', category: 'Programming Languages', level: 'Intermediate' });
  };

  const handleDeleteSkill = (id: string) => {
    setSkills(skills.filter((s) => s.id !== id));
  };

  const handleAddProject = () => {
    if (!newProject.title) return;
    setProjects([...projects, { ...newProject, id: Date.now().toString() }]);
    setNewProject({ title: '', description: '', githubUrl: '', category: 'Full-Stack Web' });
  };

  const handleDeleteProject = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id));
  };

  const handleDeleteMessage = (index: number) => {
    const updated = messages.filter((_, i) => i !== index);
    setMessages(updated);
    localStorage.setItem('portfolio_messages', JSON.stringify(updated));
  };

  // Dynamic theme accent classes
  const themeAccent = {
    emerald: {
      border: 'border-emerald-500/30',
      activeTab: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
      glow: 'shadow-[0_0_25px_rgba(16,185,129,0.2)]',
      primaryBtn: 'bg-emerald-600 hover:bg-emerald-500 text-white',
      badge: 'bg-emerald-950 text-emerald-400 border border-emerald-500/40',
      text: 'text-emerald-400',
    },
    cyan: {
      border: 'border-cyan-500/30',
      activeTab: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
      glow: 'shadow-[0_0_25px_rgba(6,182,212,0.2)]',
      primaryBtn: 'bg-cyan-600 hover:bg-cyan-500 text-white',
      badge: 'bg-cyan-950 text-cyan-400 border border-cyan-500/40',
      text: 'text-cyan-400',
    },
    violet: {
      border: 'border-purple-500/30',
      activeTab: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
      glow: 'shadow-[0_0_25px_rgba(168,85,247,0.2)]',
      primaryBtn: 'bg-purple-600 hover:bg-purple-500 text-white',
      badge: 'bg-purple-950 text-purple-400 border border-purple-500/40',
      text: 'text-purple-400',
    },
  }[theme];

  // If Not Authenticated, show Login Card with 3D Background
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-2xl p-6 overflow-hidden">
        {/* 3D Interactive Cybernetic Scene */}
        <Admin3DBackground theme={theme} />

        <div
          className={`relative z-10 w-full max-w-md p-8 sm:p-10 rounded-3xl bg-zinc-950/90 border ${themeAccent.border} ${themeAccent.glow} backdrop-blur-xl shadow-2xl transition-all duration-300`}
        >
          <div className="flex flex-col items-center text-center mb-8">
            <div
              className={`w-16 h-16 rounded-2xl ${themeAccent.badge} flex items-center justify-center mb-4 shadow-xl`}
            >
              <Shield size={32} />
            </div>
            <h2 className="text-2xl font-black text-white tracking-wide">
              ADMIN CMS PORTAL
            </h2>
            <p className="text-xs text-zinc-400 mt-1.5 font-mono">
              Naga Seshu Kumar • Verified Executive Access
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs uppercase font-mono tracking-wider text-zinc-400 mb-2">
                Security Passcode
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="Enter passcode (e.g. 2029 or seshukumar)"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-zinc-900/90 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 text-sm font-mono"
                />
                <Lock size={18} className="absolute left-3.5 top-4 text-zinc-500" />
              </div>
              {authError && (
                <p className="text-xs text-red-400 mt-2 font-mono flex items-center gap-1">
                  <AlertTriangle size={13} />
                  <span>{authError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className={`w-full py-3.5 rounded-xl ${themeAccent.primaryBtn} font-bold text-sm tracking-wide transition-all shadow-lg hover:scale-[1.02] cursor-pointer`}
            >
              Authenticate & Enter Admin
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-zinc-900/70 hover:bg-zinc-800 text-zinc-400 text-xs font-mono transition-colors"
            >
              Return to Portfolio
            </button>
          </form>

          {/* Quick theme switcher on login card */}
          <div className="mt-6 pt-5 border-t border-zinc-900 flex items-center justify-center gap-3">
            <span className="text-[11px] text-zinc-500 font-mono">Theme:</span>
            <button
              type="button"
              onClick={() => setTheme('emerald')}
              className={`w-5 h-5 rounded-full bg-emerald-500 transition-transform ${theme === 'emerald' ? 'scale-125 ring-2 ring-white' : 'opacity-60'}`}
              title="Emerald Theme"
            />
            <button
              type="button"
              onClick={() => setTheme('cyan')}
              className={`w-5 h-5 rounded-full bg-cyan-400 transition-transform ${theme === 'cyan' ? 'scale-125 ring-2 ring-white' : 'opacity-60'}`}
              title="Cyan Theme"
            />
            <button
              type="button"
              onClick={() => setTheme('violet')}
              className={`w-5 h-5 rounded-full bg-purple-500 transition-transform ${theme === 'violet' ? 'scale-125 ring-2 ring-white' : 'opacity-60'}`}
              title="Violet Theme"
            />
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard with 3D Cybernetic Scene
  return (
    <div className="fixed inset-0 z-50 flex bg-[#030605] overflow-hidden text-zinc-200">
      {/* 3D Background Layer */}
      <Admin3DBackground theme={theme} />

      {/* Sidebar Navigation */}
      <aside className="relative z-10 w-64 border-r border-zinc-900 bg-zinc-950/85 backdrop-blur-xl flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div
              className={`w-10 h-10 rounded-xl ${themeAccent.badge} flex items-center justify-center`}
            >
              <Shield size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white tracking-wide">Seshu Admin</h3>
              <p className={`text-[10px] ${themeAccent.text} font-mono font-semibold`}>
                3D CMS LIVE
              </p>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'profile'
                  ? `${themeAccent.activeTab} border`
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <User size={16} />
              <span>Profile Identity</span>
            </button>

            <button
              onClick={() => setActiveTab('education')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'education'
                  ? `${themeAccent.activeTab} border`
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <GraduationCap size={16} />
              <span>Education</span>
            </button>

            <button
              onClick={() => setActiveTab('skills')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'skills'
                  ? `${themeAccent.activeTab} border`
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <Code size={16} />
              <span>Skills Manager</span>
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'projects'
                  ? `${themeAccent.activeTab} border`
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <FolderGit2 size={16} />
              <span>Projects Showcase</span>
            </button>

            <button
              onClick={() => setActiveTab('messages')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'messages'
                  ? `${themeAccent.activeTab} border`
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Mail size={16} />
                <span>Inbox Messages</span>
              </div>
              {messages.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-black font-bold text-[10px] flex items-center justify-center">
                  {messages.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('cinematic')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'cinematic'
                  ? `${themeAccent.activeTab} border`
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <Sliders size={16} />
              <span>3D & Intro Controls</span>
            </button>

            <button
              onClick={() => setActiveTab('database')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'database'
                  ? `${themeAccent.activeTab} border`
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <Database size={16} />
              <span>Database Sync</span>
            </button>
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-zinc-900">
          {/* Theme Palette Switcher */}
          <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs">
            <span className="flex items-center gap-1.5 text-zinc-400 font-mono text-[11px]">
              <Palette size={13} />
              <span>Theme:</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme('emerald')}
                className={`w-4 h-4 rounded-full bg-emerald-500 ${theme === 'emerald' ? 'ring-2 ring-white scale-110' : 'opacity-50'}`}
              />
              <button
                type="button"
                onClick={() => setTheme('cyan')}
                className={`w-4 h-4 rounded-full bg-cyan-400 ${theme === 'cyan' ? 'ring-2 ring-white scale-110' : 'opacity-50'}`}
              />
              <button
                type="button"
                onClick={() => setTheme('violet')}
                className={`w-4 h-4 rounded-full bg-purple-500 ${theme === 'violet' ? 'ring-2 ring-white scale-110' : 'opacity-50'}`}
              />
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium transition-colors"
          >
            <Eye size={15} className={themeAccent.text} />
            <span>View Public Site</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-red-950/40 hover:bg-red-950/80 text-red-400 text-xs font-medium transition-colors"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 overflow-y-auto p-8 sm:p-12">
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-900">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${themeAccent.badge}`}>
                ENTERPRISE CMS
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">SUPABASE CONNECTED</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white capitalize tracking-wide">
              {activeTab === 'profile' && 'Personal Profile & Identity'}
              {activeTab === 'education' && 'Education & Academic Record'}
              {activeTab === 'skills' && 'Skills & Technology Inventory'}
              {activeTab === 'projects' && 'Projects & Case Studies'}
              {activeTab === 'messages' && 'Visitor Contact Inquiries'}
              {activeTab === 'cinematic' && '3D Real-Time Cinematic Controls'}
              {activeTab === 'database' && 'Database Synchronization & Clean Reset'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {saveSuccess && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono animate-pulse">
                <CheckCircle size={15} />
                <span>Saved & Synced!</span>
              </span>
            )}
            <button
              onClick={handleSaveAll}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl ${themeAccent.primaryBtn} font-semibold text-xs transition-all shadow-lg cursor-pointer hover:scale-105`}
            >
              <Save size={15} />
              <span>Save & Publish Changes</span>
            </button>
          </div>
        </div>

        {/* TAB 1: PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-3xl space-y-6">
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">Full Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">College / University</label>
                <input
                  type="text"
                  value={profile.college}
                  onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">Academic CGPA</label>
                <input
                  type="text"
                  value={profile.cgpa}
                  onChange={(e) => setProfile({ ...profile, cgpa: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">Degree Program</label>
                <input
                  type="text"
                  value={profile.degree}
                  onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">Target Graduation Year</label>
                <input
                  type="text"
                  value={profile.graduationYear}
                  onChange={(e) => setProfile({ ...profile, graduationYear: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">GitHub Profile URL</label>
                <input
                  type="text"
                  value={profile.github}
                  onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">Tagline & Bio</label>
                <textarea
                  rows={3}
                  value={profile.tagline}
                  onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EDUCATION */}
        {activeTab === 'education' && (
          <div className="max-w-3xl space-y-6">
            <div className="p-8 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md space-y-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${themeAccent.badge}`}>
                  <GraduationCap size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Undergraduate Engineering Degree</h3>
                  <p className="text-xs text-zinc-400 font-mono">B.Tech (2025 - 2029 Expected)</p>
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-900 space-y-2">
                <p className={`text-base font-semibold ${themeAccent.text}`}>
                  Vignan Lara Institute of Technology & Science — B.Tech CSM (9.2 CGPA)
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Specialized in Computer Science & Machine Learning foundations, Data Structures, Modern Web Architecture, and Scalable Software Systems.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SKILLS */}
        {activeTab === 'skills' && (
          <div className="max-w-4xl space-y-8">
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-mono text-zinc-400 mb-2">Skill Name</label>
                <input
                  type="text"
                  placeholder="e.g. Docker, Next.js, WebGL"
                  value={newSkill.name}
                  onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs"
                />
              </div>
              <div className="w-48">
                <label className="block text-xs font-mono text-zinc-400 mb-2">Category</label>
                <select
                  value={newSkill.category}
                  onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs"
                >
                  <option value="Programming Languages">Programming Languages</option>
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Database">Database</option>
                  <option value="Creative Tech">Creative Tech</option>
                </select>
              </div>
              <button
                onClick={handleAddSkill}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl ${themeAccent.primaryBtn} text-xs font-semibold`}
              >
                <Plus size={14} />
                <span>Add Skill</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md hover:border-zinc-700 transition-all"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-white">{s.name}</h4>
                    <p className={`text-[11px] ${themeAccent.text} font-mono`}>{s.category}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteSkill(s.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-900"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="max-w-4xl space-y-8">
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md space-y-4">
              <h3 className="text-sm font-bold text-white">Add New Project Showcase</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Project Title"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs"
                />
                <input
                  type="text"
                  placeholder="GitHub Repository URL"
                  value={newProject.githubUrl}
                  onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Project Description"
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs resize-none"
              />
              <button
                onClick={handleAddProject}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl ${themeAccent.primaryBtn} text-xs font-semibold`}
              >
                <Plus size={14} />
                <span>Save Project</span>
              </button>
            </div>

            <div className="space-y-4">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-5 rounded-xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md hover:border-zinc-700 transition-all"
                >
                  <div>
                    <h4 className="text-sm font-bold text-white">{p.title}</h4>
                    <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`text-xs ${themeAccent.text} font-mono mt-2 inline-block hover:underline`}
                    >
                      {p.githubUrl}
                    </a>
                  </div>
                  <button
                    onClick={() => handleDeleteProject(p.id)}
                    className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-900"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: MESSAGES */}
        {activeTab === 'messages' && (
          <div className="max-w-4xl space-y-4">
            {messages.length === 0 ? (
              <div className="p-12 text-center text-zinc-500 text-xs font-mono rounded-2xl bg-zinc-950/80 border border-zinc-900">
                No contact inquiries received yet. Messages sent via the portfolio contact form will appear here.
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-white text-sm">{m.name}</span>
                      <span className={`text-xs ${themeAccent.text} font-mono`}>{m.email}</span>
                      {m.created_at && (
                        <span className="text-[10px] text-zinc-500 font-mono">
                          {new Date(m.created_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed mt-2">{m.message}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteMessage(idx)}
                    className="p-2 text-zinc-500 hover:text-red-400 hover:bg-zinc-900 rounded-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 6: 3D & THEME CONTROLS */}
        {activeTab === 'cinematic' && (
          <div className="max-w-3xl space-y-6">
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white">Auto-Play 3D Hulk Intro on First Visit</h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Renders the full real-time 3D sky dive and ground smash intro when visitors open the site.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={cinematicSettings.autoPlayIntro}
                  onChange={(e) =>
                    setCinematicSettings({ ...cinematicSettings, autoPlayIntro: e.target.checked })
                  }
                  className="w-5 h-5 accent-emerald-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white">Procedural Web Audio Effects</h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Enable synthesized seismic sub-bass, ground crack, and wind audio by default.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={cinematicSettings.audioEnabledByDefault}
                  onChange={(e) =>
                    setCinematicSettings({
                      ...cinematicSettings,
                      audioEnabledByDefault: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-2">
                  Camera Ground Smash Trauma Intensity ({cinematicSettings.shakeIntensity}%)
                </label>
                <input
                  type="range"
                  min="20"
                  max="150"
                  value={cinematicSettings.shakeIntensity}
                  onChange={(e) =>
                    setCinematicSettings({
                      ...cinematicSettings,
                      shakeIntensity: parseInt(e.target.value),
                    })
                  }
                  className="w-full accent-emerald-500"
                />
              </div>

              {onOpenEngineTest && (
                <div className="pt-4 border-t border-zinc-900">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenEngineTest();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-mono text-xs transition-all shadow-lg cursor-pointer"
                  >
                    <Sparkles size={14} className={themeAccent.text} />
                    <span>Launch 3D Engine Inspector Environment</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: DATABASE SYNC & FRESH RESET */}
        {activeTab === 'database' && (
          <div className="max-w-3xl space-y-6">
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-zinc-800 backdrop-blur-md space-y-6">
              <div>
                <h3 className="text-base font-bold text-white mb-1">Database Management & Reset</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Manage persistent records stored in the cloud Supabase database and local storage.
                  You can purge obsolete or test entries and ensure all fresh verified content is cleanly populated.
                </p>
              </div>

              {dbNotice && (
                <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-2">
                  <CheckCircle size={16} />
                  <span>{dbNotice}</span>
                </div>
              )}

              <div className="pt-4 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-white uppercase font-mono">
                    Clear Previous Contents & Fresh Reset
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Removes outdated contents and initializes verified clean database schema.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearDatabase}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-900/60 hover:bg-red-800 border border-red-500/50 text-red-200 text-xs font-semibold transition-all cursor-pointer shadow-lg"
                >
                  <Trash2 size={14} />
                  <span>Clear & Reset Fresh</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
