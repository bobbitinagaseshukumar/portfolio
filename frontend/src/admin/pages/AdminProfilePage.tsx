import React, { useState, useEffect } from 'react';
import {
  User,
  FileText,
  Image as ImageIcon,
  Share2,
  Save,
  Globe,
  Eye,
  Plus,
  Trash2,
  Monitor,
  Smartphone,
  Sparkles,
  RotateCcw,
  X,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  EyeOff,
  Lock,
} from 'lucide-react';
import { profileService, type ProfileRecord, type SocialLinkRecord } from '../../services/profileService';
import { authService } from '../../services/authService';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { UniversalUploadField } from '../components/UniversalUploadField';

type ActiveTab = 'personal' | 'about' | 'media' | 'socials' | 'version' | 'security';

export const AdminProfilePage: React.FC = () => {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<ActiveTab>('personal');
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLinkRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Live Preview Modal State
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Confirmation Modals
  const [restoreModalOpen, setRestoreModalOpen] = useState<boolean>(false);

  // New Social Link Form
  const [newSocialPlatform, setNewSocialPlatform] = useState<string>('');
  const [newSocialUrl, setNewSocialUrl] = useState<string>('');

  // Interest tag input
  const [newInterestInput, setNewInterestInput] = useState<string>('');

  // Security & Password Change State
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(false);
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);
  const [passwordChangeMessage, setPasswordChangeMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Password validation criteria (minimum 6 chars, >=1 uppercase, >=1 special char)
  const isMinLength = newPassword.length >= 6;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\/]/.test(newPassword);
  const isMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = isMinLength && hasUppercase && hasSpecialChar && isMatch && currentPassword.trim().length > 0;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) return;

    setIsChangingPassword(true);
    setPasswordChangeMessage(null);
    try {
      const res = await authService.changePassword(currentPassword, newPassword, confirmPassword);
      setPasswordChangeMessage({
        type: 'success',
        text: res.message || 'Password successfully updated and committed to database!',
      });
      showToast('Password updated and committed to database!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordChangeMessage({
        type: 'error',
        text: err.message || 'Failed to update password.',
      });
      showToast(err.message || 'Failed to change password', 'error');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const fetchProfileData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [profileData, socialsData] = await Promise.all([
        profileService.getAdminProfile(),
        profileService.getAdminSocialLinks(),
      ]);
      setProfile(profileData);
      setSocialLinks(socialsData);
      setIsDirty(false);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve administrator profile.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleFieldChange = <K extends keyof ProfileRecord>(field: K, value: ProfileRecord[K]) => {
    if (!profile) return;
    setProfile({ ...profile, [field]: value });
    setIsDirty(true);
  };

  const handleSaveDraft = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      const updated = await profileService.updateProfile(profile, true);
      setProfile(updated);
      setIsDirty(false);
      showToast('Profile draft saved securely to database.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to save draft.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!profile) return;
    setIsPublishing(true);
    try {
      // First save changes if any
      await profileService.updateProfile(profile, false);
      const published = await profileService.publishProfile();
      setProfile(published);
      setIsDirty(false);
      showToast(`Profile v${published.version} published to live portfolio!`, 'success');
      if (previewOpen) setPreviewOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to publish profile.', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!profile) return;
    try {
      const unpublished = await profileService.unpublishProfile();
      setProfile(unpublished);
      showToast('Profile unpublished from live website.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to unpublish profile.', 'error');
    }
  };

  const handleRestoreDefaults = async () => {
    try {
      const restored = await profileService.restoreDefault();
      setProfile(restored);
      setIsDirty(false);
      setRestoreModalOpen(false);
      showToast('Profile restored to verified student defaults.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to restore defaults.', 'error');
    }
  };

  // Social Links Operations
  const handleAddSocial = async () => {
    if (!newSocialPlatform.trim() || !newSocialUrl.trim()) {
      showToast('Please enter both platform name and destination URL.', 'error');
      return;
    }

    try {
      const created = await profileService.createSocialLink({
        platform: newSocialPlatform.trim(),
        url: newSocialUrl.trim(),
        iconKey: newSocialPlatform.trim().toLowerCase() || 'link',
        displayOrder: socialLinks.length + 1,
        isVisible: true,
      });
      setSocialLinks((prev) => [...prev, created]);
      setNewSocialPlatform('');
      setNewSocialUrl('');
      showToast('Social link created successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to add social link.', 'error');
    }
  };

  const handleDeleteSocial = async (id: string) => {
    try {
      await profileService.deleteSocialLink(id);
      setSocialLinks((prev) => prev.filter((s) => s.id !== id));
      showToast('Social link removed.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete social link.', 'error');
    }
  };

  const handleToggleSocialVisibility = async (id: string, current: boolean) => {
    try {
      const updated = await profileService.updateSocialLink(id, { isVisible: !current });
      setSocialLinks((prev) => prev.map((s) => (s.id === id ? updated : s)));
      showToast(`Social link visibility set to ${!current ? 'Visible' : 'Hidden'}.`, 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to toggle visibility.', 'error');
    }
  };

  // Interest Tags
  const handleAddInterest = () => {
    if (!newInterestInput.trim() || !profile) return;
    const tag = newInterestInput.trim();
    if (!profile.interests.includes(tag)) {
      handleFieldChange('interests', [...profile.interests, tag]);
    }
    setNewInterestInput('');
  };

  const handleRemoveInterest = (tag: string) => {
    if (!profile) return;
    handleFieldChange(
      'interests',
      profile.interests.filter((i) => i !== tag)
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Profile Details & Identity Management" description="Loading profile records..." />
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="space-y-6">
        <PageHeader title="Profile Details & Identity Management" description="Error occurred" />
        <ErrorState message={error || 'Failed to load profile'} onRetry={fetchProfileData} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header with Action Bar */}
      <PageHeader
        title="Profile Details & Identity Management"
        description="Manage personal details, biographies, verified university credentials, profile media, and social networks."
        badge={`v${profile.version} • ${profile.isPublished ? 'Published' : 'Draft Only'}`}
      >
        {isDirty && (
          <span className="text-xs font-mono text-amber-600 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Unsaved Changes
          </span>
        )}

        <button
          onClick={() => setPreviewOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-mono text-[#334155] transition-colors"
        >
          <Eye size={13} className="text-sky-600" />
          <span>Live Preview</span>
        </button>

        <button
          onClick={handleSaveDraft}
          disabled={isSaving || isPublishing}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-mono text-emerald-600 font-semibold transition-colors disabled:opacity-50"
        >
          <Save size={13} />
          <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
        </button>

        <button
          onClick={handlePublish}
          disabled={isPublishing || isSaving}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold font-mono transition-colors shadow-lg shadow-emerald-500/20 disabled:opacity-50"
        >
          <Globe size={14} />
          <span>{isPublishing ? 'Publishing...' : 'Publish to Live Site'}</span>
        </button>
      </PageHeader>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E2E8F0] overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab('personal')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-mono font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'personal'
              ? 'border-emerald-500 text-emerald-600 bg-white'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <User size={15} />
          <span>Personal & Academic</span>
        </button>

        <button
          onClick={() => setActiveTab('about')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-mono font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'about'
              ? 'border-emerald-500 text-emerald-600 bg-white'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <FileText size={15} />
          <span>About Section & Bio</span>
        </button>

        <button
          onClick={() => setActiveTab('media')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-mono font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'media'
              ? 'border-emerald-500 text-emerald-600 bg-white'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <ImageIcon size={15} />
          <span>Images & Banners</span>
        </button>

        <button
          onClick={() => setActiveTab('socials')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-mono font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'socials'
              ? 'border-emerald-500 text-emerald-600 bg-white'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <Share2 size={15} />
          <span>Social Networks ({socialLinks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('version')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-mono font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'version'
              ? 'border-emerald-500 text-emerald-600 bg-white'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <Sparkles size={15} />
          <span>Workflow & History</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-mono font-semibold transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'security'
              ? 'border-emerald-500 text-emerald-600 bg-white'
              : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <ShieldCheck size={15} />
          <span>Security & Password</span>
        </button>
      </div>

      {/* TAB 1: PERSONAL & ACADEMIC INFORMATION */}
      {activeTab === 'personal' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-150">
          {/* Identity Fields Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-emerald-600 flex items-center gap-2">
              <User size={15} />
              <span>Identity & Professional Designation</span>
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Professional Title</label>
              <input
                type="text"
                value={profile.title}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Tagline / Mission</label>
              <input
                type="text"
                value={profile.tagline}
                onChange={(e) => handleFieldChange('tagline', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Availability Status</label>
              <select
                value={profile.availabilityStatus}
                onChange={(e) => handleFieldChange('availabilityStatus', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              >
                <option value="Available for Opportunities">Available for Opportunities</option>
                <option value="Open for Internships & Projects">Open for Internships & Projects</option>
                <option value="Actively Interviewing">Actively Interviewing</option>
                <option value="Currently Focusing on Research">Currently Focusing on Research</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-[#334155]">Email Address</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-[#334155]">Phone Number</label>
                <input
                  type="text"
                  value={profile.phone || ''}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  placeholder="+91..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Location</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => handleFieldChange('location', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Academic & University Credentials Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-sky-600 flex items-center gap-2">
              <Sparkles size={15} />
              <span>University & Verified Academic Record</span>
            </h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">College / University</label>
              <input
                type="text"
                value={profile.college}
                onChange={(e) => handleFieldChange('college', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Degree & Specialization</label>
              <input
                type="text"
                value={profile.degree}
                onChange={(e) => handleFieldChange('degree', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-[#334155]">CGPA (out of 10.0)</label>
                <input
                  type="text"
                  value={profile.cgpa}
                  onChange={(e) => handleFieldChange('cgpa', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-emerald-600 font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-[#334155]">Graduation Year</label>
                <input
                  type="text"
                  value={profile.graduationYear}
                  onChange={(e) => handleFieldChange('graduationYear', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-mono text-[#334155]">GitHub Repository URL</label>
              <input
                type="url"
                value={profile.githubUrl}
                onChange={(e) => handleFieldChange('githubUrl', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">LinkedIn Profile URL</label>
              <input
                type="url"
                value={profile.linkedinUrl || ''}
                onChange={(e) => handleFieldChange('linkedinUrl', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Resume Download Path</label>
              <input
                type="text"
                value={profile.resumeUrl || ''}
                onChange={(e) => handleFieldChange('resumeUrl', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ABOUT SECTION & BIOGRAPHY */}
      {activeTab === 'about' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-emerald-600 flex items-center gap-2">
                <FileText size={15} />
                <span>About Section Content Management</span>
              </h3>
              <label className="flex items-center gap-2 text-xs font-mono text-[#334155] cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.aboutVisible}
                  onChange={(e) => handleFieldChange('aboutVisible', e.target.checked)}
                  className="rounded bg-white border-[#CBD5E1] text-emerald-500 focus:ring-0"
                />
                <span>About Section Visible on Website</span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">About Section Heading</label>
              <input
                type="text"
                value={profile.aboutHeading}
                onChange={(e) => handleFieldChange('aboutHeading', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">
                Short Hero Introduction (Headline text)
              </label>
              <textarea
                rows={2}
                value={profile.shortIntro || ''}
                onChange={(e) => handleFieldChange('shortIntro', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">
                About Overview Description (Summary card)
              </label>
              <textarea
                rows={3}
                value={profile.aboutDescription}
                onChange={(e) => handleFieldChange('aboutDescription', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">
                Detailed Biography & Technical Journey
              </label>
              <textarea
                rows={4}
                value={profile.detailedBio || profile.bio}
                onChange={(e) => {
                  handleFieldChange('detailedBio', e.target.value);
                  handleFieldChange('bio', e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-[#334155]">Career Objectives & Vision</label>
              <textarea
                rows={2}
                value={profile.careerObjectives}
                onChange={(e) => handleFieldChange('careerObjectives', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Professional Interests Tag Manager */}
            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
              <label className="block text-xs font-mono text-[#334155]">Professional Interests & Pillars</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-mono"
                  >
                    <span>{interest}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(interest)}
                      className="text-[#64748B] hover:text-rose-600"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 max-w-md">
                <input
                  type="text"
                  value={newInterestInput}
                  onChange={(e) => setNewInterestInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
                  placeholder="e.g. Distributed Consensus, Neural Rendering"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddInterest}
                  className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-white text-xs font-mono"
                >
                  Add Tag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE IMAGES & MEDIA */}
      {activeTab === 'media' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-150">
          {/* Avatar Image Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4 shadow-sm flex flex-col justify-between">
            <UniversalUploadField
              label="Profile Avatar (Headshot)"
              helperText="1:1 square crop with live circular avatar mask. Displayed in Navbar and About section."
              type="image"
              aspectRatio="1:1"
              circularPreview={true}
              sectionContext="Profile Avatar"
              value={profile.avatarUrl || ''}
              onChange={(url) => handleFieldChange('avatarUrl', url)}
            />
          </div>

          {/* Hero Banner Image Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4 shadow-sm flex flex-col justify-between">
            <UniversalUploadField
              label="Cinematic Hero Banner"
              helperText="16:9 widescreen or 4:3 crop. Ambient visual centerpiece."
              type="image"
              aspectRatio="16:9"
              sectionContext="Hero Banner"
              value={profile.heroImageUrl || ''}
              onChange={(url) => handleFieldChange('heroImageUrl', url)}
            />
          </div>

          {/* Background Ambient Card */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4 shadow-sm flex flex-col justify-between">
            <UniversalUploadField
              label="About Background Texture"
              helperText="Subtle backdrop texture for deep reading experience."
              type="image"
              aspectRatio="16:9"
              sectionContext="About Backdrop"
              value={profile.backgroundImageUrl || ''}
              onChange={(url) => handleFieldChange('backgroundImageUrl', url)}
            />
          </div>
        </div>
      )}

      {/* TAB 4: SOCIAL LINKS MANAGEMENT */}
      {activeTab === 'socials' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Add New Link Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-emerald-600 flex items-center gap-2">
              <Plus size={15} />
              <span>Configure New Professional Platform Link</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-mono text-[#64748B]">Platform Name</label>
                <input
                  type="text"
                  value={newSocialPlatform}
                  onChange={(e) => setNewSocialPlatform(e.target.value)}
                  placeholder="e.g. X / Twitter"
                  className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-mono text-[#64748B]">Destination URL</label>
                <input
                  type="url"
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                />
              </div>

              <div className="space-y-1 flex flex-col justify-end">
                <button
                  type="button"
                  onClick={handleAddSocial}
                  className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold font-mono transition-colors shadow-sm"
                >
                  Add Social Link
                </button>
              </div>
            </div>
          </div>

          {/* Social Links List */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-[#0F172A]">
                Active Social Network Channels
              </h3>
              <span className="text-xs font-mono text-[#64748B]">{socialLinks.length} Configured</span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {socialLinks.map((link) => (
                <div key={link.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 truncate">
                    <div className="w-8 h-8 rounded-lg bg-[#F1F5F9] border border-[#CBD5E1] flex items-center justify-center text-emerald-600 shrink-0 font-mono text-xs font-bold">
                      {link.platform.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#0F172A] font-mono text-xs">{link.platform}</span>
                        <StatusBadge
                          status={link.isVisible ? 'published' : 'draft'}
                          variant={link.isVisible ? 'published' : 'draft'}
                          size="sm"
                        />
                      </div>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#64748B] hover:text-emerald-600 font-mono truncate block"
                      >
                        {link.url}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleSocialVisibility(link.id, link.isVisible)}
                      className="px-2.5 py-1 rounded bg-[#F1F5F9] hover:bg-zinc-750 text-xs font-mono text-[#334155]"
                    >
                      {link.isVisible ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSocial(link.id)}
                      className="p-1 rounded text-[#64748B] hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
                      title="Delete Social Link"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PUBLISHING WORKFLOW & VERSION HISTORY */}
      {activeTab === 'version' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-6 animate-in fade-in duration-150 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-sm font-bold font-mono text-[#0F172A]">
                Content Workflow & Publishing Controls
              </h3>
              <p className="text-xs font-mono text-[#64748B] mt-0.5">
                Manage live status, track version releases, or rollback to verified defaults.
              </p>
            </div>
            <StatusBadge
              status={profile.isPublished ? 'Live on Website' : 'Draft Offline'}
              variant={profile.isPublished ? 'published' : 'draft'}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <span className="text-[#64748B] uppercase">Current Version</span>
              <div className="text-xl font-bold text-emerald-600">Release v{profile.version}</div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <span className="text-[#64748B] uppercase">Last Published Date</span>
              <div className="text-sm font-bold text-[#0F172A]">
                {profile.publishedAt ? new Date(profile.publishedAt).toLocaleString() : 'Not Published'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <span className="text-[#64748B] uppercase">Draft Status</span>
              <div className="text-sm font-bold text-[#334155]">
                {profile.isDraft ? 'Pending Draft Changes' : 'All Changes Published'}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-bold font-mono text-[#0F172A]">Emergency Controls</h4>
              <p className="text-[11px] font-mono text-[#64748B]">
                Unpublish entire profile or revert to verified student baseline credentials.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {profile.isPublished ? (
                <button
                  type="button"
                  onClick={handleUnpublish}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 border border-amber-500/30 text-xs font-mono font-semibold transition-colors"
                >
                  Unpublish Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePublish}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold transition-colors"
                >
                  Publish Profile
                </button>
              )}

              <button
                type="button"
                onClick={() => setRestoreModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-mono font-semibold transition-colors flex items-center gap-1.5"
              >
                <RotateCcw size={13} />
                <span>Restore Baseline Default</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SECURITY & PASSWORD MANAGEMENT */}
      {activeTab === 'security' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E2E8F0] gap-3">
              <div>
                <h3 className="text-sm font-bold font-mono text-[#0F172A] flex items-center gap-2">
                  <KeyRound size={16} className="text-emerald-600" />
                  <span>Administrator Password & Database Synchronization</span>
                </h3>
                <p className="text-xs font-mono text-[#64748B] mt-1">
                  Change your administrator password. Changes are cryptographically hashed and saved directly to the database.
                </p>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 w-fit">
                PostgreSQL Synced
              </span>
            </div>

            {/* Notification Banner */}
            {passwordChangeMessage && (
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 text-xs font-mono ${
                  passwordChangeMessage.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-700'
                }`}
              >
                {passwordChangeMessage.type === 'success' ? (
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{passwordChangeMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-6 max-w-xl">
              {/* Current Password */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-[#334155] font-semibold block">
                  Current Password / Passcode <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password or passcode"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#334155]"
                    tabIndex={-1}
                  >
                    {showCurrentPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-[#334155] font-semibold block">
                  New Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#334155]"
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div className="space-y-2">
                <label className="text-xs font-mono text-[#334155] font-semibold block">
                  Confirm New Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type new password to confirm"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#334155]"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Password Rule Requirements Checklist */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <div className="text-[11px] font-mono font-bold text-[#64748B] uppercase tracking-wider">
                  Mandatory Password Requirements
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  <div className={`flex items-center gap-2 ${isMinLength ? 'text-emerald-600' : 'text-[#64748B]'}`}>
                    <CheckCircle2 size={14} className={isMinLength ? 'text-emerald-600' : 'text-[#94A3B8]'} />
                    <span>Minimum 6 characters</span>
                  </div>
                  <div className={`flex items-center gap-2 ${hasUppercase ? 'text-emerald-600' : 'text-[#64748B]'}`}>
                    <CheckCircle2 size={14} className={hasUppercase ? 'text-emerald-600' : 'text-[#94A3B8]'} />
                    <span>At least 1 uppercase letter (A-Z)</span>
                  </div>
                  <div className={`flex items-center gap-2 ${hasSpecialChar ? 'text-emerald-600' : 'text-[#64748B]'}`}>
                    <CheckCircle2 size={14} className={hasSpecialChar ? 'text-emerald-600' : 'text-[#94A3B8]'} />
                    <span>At least 1 special char (!@#$...)</span>
                  </div>
                  <div className={`flex items-center gap-2 ${isMatch ? 'text-emerald-600' : 'text-[#64748B]'}`}>
                    <CheckCircle2 size={14} className={isMatch ? 'text-emerald-600' : 'text-[#94A3B8]'} />
                    <span>Passwords match</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={!isPasswordValid || isChangingPassword}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] text-white text-xs font-mono font-bold transition-colors shadow-xs disabled:shadow-none flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock size={14} />
                <span>{isChangingPassword ? 'Updating Database...' : 'Update Password & Save to Database'}</span>
              </button>
            </form>
          </div>

          {/* Security Info Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-1.5">
              <span className="text-[#64748B] uppercase font-bold text-[10px] flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-600" />
                Cryptographic Hashing
              </span>
              <p className="text-[#64748B] text-[11px] leading-relaxed">
                Passwords are never stored in plain text. They are hashed using scrypt with unique cryptographic salts before storing in the PostgreSQL database.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-1.5">
              <span className="text-[#64748B] uppercase font-bold text-[10px] flex items-center gap-1.5">
                <Lock size={13} className="text-sky-600" />
                Two-Factor Verification
              </span>
              <p className="text-[#64748B] text-[11px] leading-relaxed">
                After password verification, an ultra-fast second factor OTP is dispatched to your registered email address to protect your portfolio.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-5xl h-[90vh] rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="h-14 px-6 border-b border-[#E2E8F0] bg-white flex items-center justify-between shrink-0 font-mono text-xs">
              <div className="flex items-center gap-3">
                <span className="font-bold text-[#0F172A] flex items-center gap-2">
                  <Eye size={16} className="text-sky-600" />
                  <span>LIVE PROFILE PREVIEW</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 border border-amber-500/20 text-[10px] font-bold">
                  PREVIEW MODE • NOT PUBLISHED YET
                </span>
              </div>

              {/* Device Toggle */}
              <div className="flex items-center gap-3">
                <div className="flex items-center p-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1.5 rounded ${
                      previewDevice === 'desktop' ? 'bg-[#F1F5F9] text-[#0F172A]' : 'text-[#64748B]'
                    }`}
                    title="Desktop Preview"
                  >
                    <Monitor size={15} />
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1.5 rounded ${
                      previewDevice === 'mobile' ? 'bg-[#F1F5F9] text-[#0F172A]' : 'text-[#64748B]'
                    }`}
                    title="Mobile Preview"
                  >
                    <Smartphone size={15} />
                  </button>
                </div>

                <button
                  onClick={handlePublish}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
                >
                  Publish Now
                </button>

                <button onClick={() => setPreviewOpen(false)} className="text-[#64748B] hover:text-[#0F172A]">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Body: Render Simulated Public Component */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC] flex justify-center items-start custom-scrollbar">
              <div
                className={`transition-all duration-200 border border-[#E2E8F0] rounded-2xl bg-[#F8FAFC] p-8 shadow-2xl space-y-8 ${
                  previewDevice === 'mobile' ? 'w-[375px]' : 'w-full max-w-4xl'
                }`}
              >
                {/* Hero Simulation */}
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs font-mono font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>{profile.availabilityStatus}</span>
                  </div>

                  <h1 className="text-3xl md:text-5xl font-black text-[#0F172A] tracking-tight">
                    {profile.name}
                  </h1>

                  <p className="text-base text-emerald-600 font-mono font-semibold">
                    {profile.title}
                  </p>

                  <p className="text-xs md:text-sm text-[#334155] leading-relaxed font-mono">
                    {profile.shortIntro || profile.tagline}
                  </p>

                  {/* Social Buttons */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {socialLinks
                      .filter((s) => s.isVisible)
                      .map((s) => (
                        <span
                          key={s.id}
                          className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#334155]"
                        >
                          {s.platform}
                        </span>
                      ))}
                  </div>
                </div>

                {/* About Section Simulation */}
                {profile.aboutVisible && (
                  <div className="pt-6 border-t border-[#E2E8F0] space-y-4">
                    <h2 className="text-xl font-bold text-[#0F172A] font-mono flex items-center gap-2">
                      <Sparkles size={18} className="text-emerald-600" />
                      <span>{profile.aboutHeading}</span>
                    </h2>

                    <p className="text-xs text-[#334155] leading-relaxed font-mono">
                      {profile.aboutDescription}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <span className="text-[10px] text-[#64748B] font-mono uppercase">University</span>
                        <div className="text-xs font-bold text-[#0F172A] truncate">{profile.college}</div>
                      </div>

                      <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <span className="text-[10px] text-[#64748B] font-mono uppercase">Degree</span>
                        <div className="text-xs font-bold text-[#0F172A] truncate">{profile.degree}</div>
                      </div>

                      <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <span className="text-[10px] text-[#64748B] font-mono uppercase">CGPA</span>
                        <div className="text-xs font-bold text-emerald-600">{profile.cgpa} / 10.0</div>
                      </div>

                      <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                        <span className="text-[10px] text-[#64748B] font-mono uppercase">Graduation</span>
                        <div className="text-xs font-bold text-[#0F172A]">{profile.graduationYear}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {profile.interests.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[11px] font-mono border border-emerald-500/20"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialogs */}
      <ConfirmModal
        isOpen={restoreModalOpen}
        title="Restore Default Profile Values?"
        message="This will overwrite current draft changes with the verified baseline student profile for Naga Seshu Kumar (B.Tech CSM 2029, CGPA 9.2). You can review before publishing."
        confirmLabel="Restore Defaults"
        variant="warning"
        onConfirm={handleRestoreDefaults}
        onCancel={() => setRestoreModalOpen(false)}
      />
    </div>
  );
};

export default AdminProfilePage;
