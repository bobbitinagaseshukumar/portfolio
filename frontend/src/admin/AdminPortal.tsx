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
} from 'lucide-react';

interface AdminPortalProps {
  onClose: () => void;
  onOpenEngineTest?: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ onClose, onOpenEngineTest }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'education' | 'skills' | 'projects' | 'messages' | 'cinematic'>('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Profile State
  const [profile, setProfile] = useState({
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
      description: 'Full-screen 3D WebGL ground smash intro with procedural physics debris.',
      githubUrl: 'https://github.com/bobbitinagaseshukumar/portfolio',
      category: 'Creative Engineering',
    },
    {
      id: '2',
      title: 'Full-Stack Developer CMS & Admin Portal',
      description: 'Multi-tier content management system with Supabase backend and 3D effects.',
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

  // Load persisted state
  useEffect(() => {
    const auth = sessionStorage.getItem('portfolio_admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }

    const savedProfile = localStorage.getItem('portfolio_admin_profile');
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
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
    // Default passcodes: 2029 or seshukumar or admin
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

  const handleSaveAll = () => {
    localStorage.setItem('portfolio_admin_profile', JSON.stringify(profile));
    localStorage.setItem('portfolio_admin_skills', JSON.stringify(skills));
    localStorage.setItem('portfolio_admin_projects', JSON.stringify(projects));
    localStorage.setItem('portfolio_admin_settings', JSON.stringify(cinematicSettings));

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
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

  // If Not Authenticated, show sleek Login Card
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6">
        <div className="w-full max-w-md p-8 rounded-3xl bg-zinc-950 border border-emerald-500/30 shadow-2xl glow-green relative">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-emerald-950 border border-emerald-400/40 flex items-center justify-center text-emerald-400 mb-4 shadow-lg">
              <Shield size={28} />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-wide">
              Admin CMS Portal
            </h2>
            <p className="text-xs text-zinc-400 mt-1 font-mono">
              Naga Seshu Kumar • Authorized Access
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
                  placeholder="Enter passcode (e.g. 2029)"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400 text-sm"
                />
                <Lock size={18} className="absolute left-3.5 top-3.5 text-zinc-500" />
              </div>
              {authError && (
                <p className="text-xs text-red-400 mt-2 font-mono">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-semibold text-sm transition-all glow-green cursor-pointer shadow-lg"
            >
              Authenticate & Unlock
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 text-xs font-mono transition-colors"
            >
              Return to Portfolio
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="fixed inset-0 z-50 flex bg-[#050807] overflow-hidden text-zinc-200">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-emerald-950/80 bg-zinc-950/90 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Shield size={18} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Seshu Admin</h3>
              <p className="text-[10px] text-emerald-400 font-mono">VERIFIED LIVE</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'profile'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <User size={16} />
              <span>Profile Details</span>
            </button>

            <button
              onClick={() => setActiveTab('education')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === 'education'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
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
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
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
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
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
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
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
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <Sliders size={16} />
              <span>3D & Theme Controls</span>
            </button>
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-zinc-900">
          <button
            onClick={onClose}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium transition-colors"
          >
            <Eye size={15} className="text-emerald-400" />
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
      <main className="flex-1 overflow-y-auto p-8 sm:p-12">
        {/* Top Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-emerald-950/60">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white capitalize tracking-wide">
              {activeTab === 'profile' && 'Personal Profile & Identity'}
              {activeTab === 'education' && 'Education & Academic Record'}
              {activeTab === 'skills' && 'Skills & Technology Inventory'}
              {activeTab === 'projects' && 'Projects & Case Studies'}
              {activeTab === 'messages' && 'Visitor Contact Inquiries'}
              {activeTab === 'cinematic' && '3D Real-Time Cinematic Controls'}
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-mono">
              Live updates synchronize immediately with the public portfolio.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {saveSuccess && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                <CheckCircle size={15} />
                <span>Saved successfully!</span>
              </span>
            )}
            <button
              onClick={handleSaveAll}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all glow-green cursor-pointer shadow-lg"
            >
              <Save size={15} />
              <span>Save & Publish Changes</span>
            </button>
          </div>
        </div>

        {/* TAB 1: PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-3xl space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-2">Tagline & Bio</label>
              <textarea
                rows={3}
                value={profile.tagline}
                onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>
          </div>
        )}

        {/* TAB 2: EDUCATION */}
        {activeTab === 'education' && (
          <div className="max-w-3xl space-y-6">
            <div className="p-6 rounded-2xl bg-zinc-950 border border-emerald-950">
              <h3 className="text-base font-bold text-white mb-2">Current Academic Enrollment</h3>
              <p className="text-sm text-emerald-400 font-mono mb-4">
                Vignan Lara Institute of Technology & Science — B.Tech CSM (9.2 CGPA)
              </p>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Specialized in Machine Learning foundations, Data Structures, Object-Oriented Software Design, and full-stack development methodologies.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: SKILLS */}
        {activeTab === 'skills' && (
          <div className="max-w-4xl space-y-8">
            {/* Add Skill Form */}
            <div className="p-6 rounded-2xl bg-zinc-950 border border-emerald-950 flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-mono text-zinc-400 mb-2">Skill Name</label>
                <input
                  type="text"
                  placeholder="e.g. Docker, Next.js"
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
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                <Plus size={14} />
                <span>Add Skill</span>
              </button>
            </div>

            {/* Existing Skills Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-zinc-950 border border-zinc-800/80"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-white">{s.name}</h4>
                    <p className="text-[11px] text-emerald-400 font-mono">{s.category}</p>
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
            {/* Add Project Form */}
            <div className="p-6 rounded-2xl bg-zinc-950 border border-emerald-950 space-y-4">
              <h3 className="text-sm font-bold text-white">Add New Project</h3>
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
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                <Plus size={14} />
                <span>Save Project</span>
              </button>
            </div>

            {/* Existing Projects */}
            <div className="space-y-4">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-5 rounded-xl bg-zinc-950 border border-zinc-800"
                >
                  <div>
                    <h4 className="text-sm font-bold text-white">{p.title}</h4>
                    <p className="text-xs text-zinc-400 mt-1">{p.description}</p>
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-emerald-400 font-mono mt-2 inline-block hover:underline"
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
              <div className="p-12 text-center text-zinc-500 text-xs font-mono rounded-2xl bg-zinc-950 border border-zinc-900">
                No contact inquiries received yet. Messages sent via the portfolio contact form will appear here.
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-zinc-950 border border-emerald-950/80 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-white text-sm">{m.name}</span>
                      <span className="text-xs text-emerald-400 font-mono">{m.email}</span>
                      {m.date && (
                        <span className="text-[10px] text-zinc-500 font-mono">
                          {new Date(m.date).toLocaleDateString()}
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
            <div className="p-6 rounded-2xl bg-zinc-950 border border-emerald-950 space-y-6">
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

              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-2">Physics Debris Rock Density</label>
                <select
                  value={cinematicSettings.debrisDensity}
                  onChange={(e) =>
                    setCinematicSettings({ ...cinematicSettings, debrisDensity: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs"
                >
                  <option value="High (120 rocks)">High (120 rocks with depth physics)</option>
                  <option value="Medium (60 rocks)">Medium (60 rocks - balanced)</option>
                  <option value="Low (30 rocks)">Low (30 rocks - mobile lightweight)</option>
                </select>
              </div>

              {onOpenEngineTest && (
                <div className="pt-4 border-t border-zinc-900">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenEngineTest();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/90 border border-emerald-500/40 text-emerald-300 font-mono text-xs transition-all shadow-lg cursor-pointer"
                  >
                    <span>Launch Reusable 3D Engine Test Environment</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
